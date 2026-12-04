// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CompetitionStatus } from '@pitchrank/contracts'
import { Shell, WorkspaceShell } from './shell'

afterEach(cleanup)

function show(pathname: string, status: CompetitionStatus = 'JUDGING', signOut?: () => void) {
  return render(
    <MemoryRouter initialEntries={[pathname]}>
      <Shell basePath="/judge" event="RIXON 26" edition="Software entry" status={status} judge={{ name: 'Amira Reyes', seat: 1, panelSize: 3 }} signOut={signOut}>
        <h1>Judging desk</h1>
      </Shell>
    </MemoryRouter>,
  )
}

describe('Organizer shell', () => {
  it('links the event switcher and five tabs to the event pages', () => {
    const basePath = '/organizer/events/health-tech'
    render(<MemoryRouter initialEntries={[`${basePath}/criteria`]}>
      <WorkspaceShell workspace="Organizer" basePath={basePath} event="Health-Tech Sprint" edition="Spring cohort"
        status="SETUP" eventSwitcherPath="/organizer/events" identity="Organizer">
        <h1>Judging criteria</h1>
      </WorkspaceShell>
    </MemoryRouter>)

    const nav = within(screen.getByRole('navigation', { name: 'Organizer workspace' }))
    expect(nav.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Control room', basePath],
      ['Teams', `${basePath}/teams`],
      ['Judges', `${basePath}/judges`],
      ['Criteria', `${basePath}/criteria`],
      ['Results', `${basePath}/results`],
    ])
    expect(nav.getByRole('link', { name: 'Criteria', current: 'page' })).toBeDefined()
    const switcher = screen.getByRole('link', { name: 'Switch event, current: Health-Tech Sprint' })
    expect(switcher.getAttribute('href')).toBe('/organizer/events')
    expect(within(switcher).getByText('Spring cohort')).toBeDefined()
    expect(screen.getByRole('status').textContent).toBe('Setup')
    expect(screen.getByRole('status').classList.contains('pr-badge-neutral')).toBe(true)
  })

  it('uses the legacy completed status and shows a note without main tabs for archived events', () => {
    const basePath = '/organizer/events/rixon-26'
    render(<MemoryRouter initialEntries={[`${basePath}/results`]}>
      <WorkspaceShell workspace="Organizer" basePath={basePath} event="RIXON 26" state="Judging completed"
        eventSwitcherPath="/organizer/events" identity="Organizer"
        readOnly={{ completedDate: '3 Dec 2026', currentEvent: { name: 'RIXON 27', path: '/organizer/events/rixon-27' } }}>
        <h1>Final results</h1>
      </WorkspaceShell>
    </MemoryRouter>)

    expect(screen.queryByRole('navigation', { name: 'Organizer workspace' })).toBeNull()
    expect(screen.queryByText('Software entry')).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('Judging closed')
    const note = screen.getByRole('note')
    expect(within(note).getByText('RIXON 26').tagName).toBe('STRONG')
    expect(note.textContent).toContain('Completed 3 Dec 2026 · Read only')
    expect(within(note).getByRole('link', { name: 'Back to RIXON 27' }).getAttribute('href')).toBe('/organizer/events/rixon-27')
    expect(screen.getByRole('banner').lastElementChild).toBe(note)
  })

  it('can omit tabs on the events index while leaving the switcher in the bar', () => {
    render(<MemoryRouter initialEntries={['/organizer/events']}>
      <WorkspaceShell workspace="Organizer" basePath="/organizer/events/health-tech" event="Health-Tech Sprint"
        state="Setting up" eventSwitcherPath="/organizer/events" hideTabs identity="Organizer">
        <h1>Events</h1>
      </WorkspaceShell>
    </MemoryRouter>)

    expect(screen.getByRole('status').textContent).toBe('Setup')
    expect(screen.getByRole('link', { name: 'Switch event, current: Health-Tech Sprint' })).toBeDefined()
    expect(screen.queryByRole('navigation', { name: 'Organizer workspace' })).toBeNull()
    expect(screen.queryByRole('note')).toBeNull()
  })
})

describe('Judge shell', () => {
  it('shows the three destinations, judge identity and a skip link to content', () => {
    const { container } = show('/judge')
    const nav = within(screen.getByRole('navigation', { name: 'Judge workspace' }))
    expect(nav.getAllByRole('link').map(link => link.textContent)).toEqual(['Desk', 'Teams', 'Leaderboard'])
    expect(nav.queryByRole('link', { name: 'My evaluations' })).toBeNull()
    expect(screen.queryByRole('link', { name: /Switch event/ })).toBeNull()
    expect(nav.getByRole('link', { name: 'Desk' }).getAttribute('aria-current')).toBe('page')
    expect(nav.getByRole('link', { name: 'Leaderboard' }).getAttribute('href')).toBe('/judge/leaderboard')
    expect(container.firstElementChild).toBe(screen.getByRole('link', { name: 'Skip to content' }))
    expect(screen.getByRole('main').id).toBe('content')
    expect(screen.getByText('RIXON 26')).toBeDefined()
    expect(screen.getByText('Software entry')).toBeDefined()
    expect(screen.getByText('Amira Reyes')).toBeDefined()
    expect(screen.getByText('Judge 1')).toBeDefined()
  })

  it('keeps Teams current on a team brief', () => {
    show('/judge/teams/civicdesk')
    expect(screen.getByRole('link', { name: 'Teams', current: 'page' })).toBeDefined()
    expect(screen.getByRole('link', { name: 'Desk' }).hasAttribute('aria-current')).toBe(false)
  })

  it('keeps Desk current on a scorecard', () => {
    show('/judge/evaluate/civicdesk')
    expect(screen.getByRole('link', { name: 'Desk', current: 'page' })).toBeDefined()
  })

  it.each([
    ['SETUP', 'Setting up', 'neutral'],
    ['JUDGING', 'Judging open', 'live'],
    ['COMPLETED', 'Judging closed', 'ok'],
  ] as const)('shows the %s event status', (status, label, tone) => {
    show('/judge', status)
    const chip = screen.getByRole('status')
    expect(chip.textContent).toBe(label)
    expect(chip.classList.contains('pr-badge-' + tone)).toBe(true)
    expect(Boolean(chip.querySelector('.pr-dot'))).toBe(status === 'JUDGING')
  })

  it('offers sign-out in the judge name disclosure', () => {
    const signOut = vi.fn()
    show('/judge', 'JUDGING', signOut)
    const summary = screen.getByText('Amira Reyes').closest('summary')!
    fireEvent.click(summary)
    expect(summary.parentElement?.hasAttribute('open')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalledOnce()
    fireEvent.keyDown(summary, { key: 'Escape' })
    expect(summary.parentElement?.hasAttribute('open')).toBe(false)
    expect(document.activeElement).toBe(summary)
  })
})
