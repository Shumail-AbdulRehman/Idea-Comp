// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CompetitionStatus } from '@pitchrank/contracts'
import { Shell } from './shell'

afterEach(cleanup)

function show(pathname: string, status: CompetitionStatus = 'JUDGING', signOut?: () => void) {
  return render(
    <MemoryRouter initialEntries={[pathname]}>
      <Shell basePath="/judge" event="RIXON 26" status={status} judge={{ name: 'Amira Reyes', seat: 1, panelSize: 3 }} signOut={signOut}>
        <h1>Judging desk</h1>
      </Shell>
    </MemoryRouter>,
  )
}

describe('Judge shell', () => {
  it('shows the three destinations, judge identity and a skip link to content', () => {
    const { container } = show('/judge')
    const nav = within(screen.getByRole('navigation', { name: 'Judge workspace' }))
    expect(nav.getAllByRole('link').map(link => link.textContent)).toEqual(['Desk', 'Teams', 'Leaderboard'])
    expect(nav.queryByRole('link', { name: 'My evaluations' })).toBeNull()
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
