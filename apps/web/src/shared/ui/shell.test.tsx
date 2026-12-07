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
  const eventsPath = '/organizer/events'
  const eventPath = eventsPath + '/health-tech'
  const tabs = [
    { label: 'Control room', path: eventPath },
    { label: 'Teams', path: eventPath + '/teams' },
    { label: 'Judges', path: eventPath + '/judges' },
    { label: 'Criteria', path: eventPath + '/criteria' },
    { label: 'Results', path: eventPath + '/results' },
  ]

  it('keeps Events in the global bar and renders the current event breadcrumb, status and five tabs below', () => {
    render(<MemoryRouter initialEntries={[`${eventPath}/criteria`]}>
      <WorkspaceShell workspace="Organizer" eventsPath={eventsPath} identity="Organizer"
        eventHeader={{ name: 'Health-Tech Sprint', edition: 'Spring cohort', status: 'SETUP', isCurrent: true, readOnly: false, tabs }}>
        <h1>Criteria</h1>
      </WorkspaceShell>
    </MemoryRouter>)

    const bar = within(screen.getByRole('banner'))
    const globalNav = within(bar.getByRole('navigation', { name: 'Organizer workspace' }))
    expect(globalNav.getAllByRole('link').map(link => link.textContent)).toEqual(['Events'])
    const events = globalNav.getByRole('link', { name: 'Events' })
    expect(events.hasAttribute('aria-current')).toBe(false)
    expect(events.classList.contains('pr-button-secondary')).toBe(true)
    expect(events.querySelector('svg[aria-hidden="true"]')).toBeTruthy()
    expect(bar.getByRole('link', { name: 'PitchRank' }).getAttribute('href')).toBe(eventsPath)
    const crumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }))
    expect(crumbs.getByRole('link', { name: 'Events' }).getAttribute('href')).toBe(eventsPath)
    expect(crumbs.getByText('Health-Tech Sprint').getAttribute('aria-current')).toBe('page')
    const nav = within(screen.getByRole('navigation', { name: 'Event workspace' }))
    expect(nav.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])).toEqual(
      tabs.map(tab => [tab.label, tab.path]),
    )
    expect(nav.getByRole('link', { name: 'Criteria', current: 'page' })).toBeDefined()
    expect(screen.getByText('Spring cohort')).toBeDefined()
    const title = within(screen.getAllByText('Health-Tech Sprint').find(element => element.tagName === 'STRONG')!.parentElement!)
    expect(title.getByText('Current event')).toBeDefined()
    expect(title.getByRole('status').textContent).toBe('Setup')
    expect(screen.getByRole('status').textContent).toBe('Setup')
    expect(screen.getByRole('status').classList.contains('pr-badge-neutral')).toBe(true)
  })

  it('marks Events active and omits the event header on the Events index', () => {
    render(<MemoryRouter initialEntries={[eventsPath]}>
      <WorkspaceShell workspace="Organizer" eventsPath={eventsPath} identity="Organizer">
        <h1>Events</h1>
      </WorkspaceShell>
    </MemoryRouter>)

    expect(screen.getByRole('link', { name: 'Events', current: 'page' }).classList.contains('pr-button-primary')).toBe(true)
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull()
    expect(screen.queryByRole('navigation', { name: 'Event workspace' })).toBeNull()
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
    expect(screen.getByText('Judge')).toBeDefined()
    expect(screen.queryByText('Judge 1')).toBeNull()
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
