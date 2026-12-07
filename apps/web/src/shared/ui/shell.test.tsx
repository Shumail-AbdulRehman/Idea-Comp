// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { AccountMenu, Shell, WorkspaceShell, type ShellFreshness } from './shell'

afterEach(cleanup)

const root = '/organizer/events'
const event = root + '/health'
const tabs = [
  { label: 'Control room', href: event, live: true },
  { label: 'Teams', href: event + '/teams', count: 19 },
  { label: 'Criteria', href: event + '/criteria', count: 10 },
]

function Location() {
  return <output aria-label="Route">{useLocation().pathname}</output>
}

function organizer(freshness?: ShellFreshness) {
  return <WorkspaceShell workspace="Organizer" eventsPath={root} identity="Organizer" tabs={tabs} lifecycle="JUDGING" freshness={freshness}
    switcher={{ label: 'Health-Tech Sprint', context: 'Current event', live: true, allEventsHref: root, events: [
      { name: 'Health-Tech Sprint', href: event, stage: 'JUDGING', current: true },
      { name: 'RIXON 26', edition: 'Software entry', href: root + '/rixon', stage: 'COMPLETED', current: false },
    ] }}>
    <h1>Manage criteria</h1>
    <Location />
  </WorkspaceShell>
}

it('renders one bar, event switcher and active tabs with counts and a labelled stage track', () => {
  render(<MemoryRouter initialEntries={[event + '/criteria']}>{organizer({ state: 'live' })}</MemoryRouter>)
  const bar = within(screen.getByRole('banner'))
  expect(bar.getByRole('link', { name: 'PitchRank' }).getAttribute('href')).toBe(root)
  const switcher = bar.getByRole('button', { name: 'Health-Tech Sprint, Current event' })
  fireEvent.click(switcher)
  const menu = within(bar.getByRole('menu'))
  expect(menu.getByRole('menuitem', { name: /Health-Tech Sprint.*Judging/ })).toBeDefined()
  expect(menu.getByRole('menuitem', { name: /RIXON 26.*Closed/ })).toBeDefined()
  fireEvent.click(menu.getByRole('menuitem', { name: 'All events' }))
  expect(screen.getByLabelText('Route').textContent).toBe(root)
  fireEvent.click(switcher)
  fireEvent.click(screen.getByRole('menuitem', { name: /Health-Tech Sprint.*Judging/ }))
  expect(screen.getByLabelText('Route').textContent).toBe(event)
  const nav = within(bar.getByRole('navigation', { name: 'Event workspace' }))
  expect(nav.getByRole('link', { name: 'Control room', current: 'page' })).toBeDefined()
  expect(nav.getByRole('link', { name: 'Teams', description: '19' })).toBeDefined()
  expect(nav.getByRole('link', { name: 'Criteria', description: '10' })).toBeDefined()
  expect(bar.getByRole('list', { name: 'Event stage: Judging' })).toBeDefined()
  expect(bar.getByText('Live · updated just now')).toBeDefined()
  expect(bar.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull()
  expect(bar.queryByRole('heading')).toBeNull()
})

it('reports reconnecting and keeps the skip link pointed at the content landmark', () => {
  render(<MemoryRouter initialEntries={[event + '/criteria']}>{organizer({ state: 'reconnecting', seconds: 12 })}</MemoryRouter>)
  expect(screen.getByText('Reconnecting · last update 12 s ago')).toBeDefined()
  const main = screen.getByRole('main')
  expect(main.tabIndex).toBe(-1)
  expect(screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href')).toBe('#' + main.id)
})

it.each([
  ['/judge', 'Desk'],
  ['/judge/teams/civicdesk', 'Teams'],
  ['/judge/evaluate/civicdesk', 'Desk'],
])('keeps %s on the correct judge tab and shows a static event pill', (url, current) => {
  render(<MemoryRouter initialEntries={[url]}>
    <Shell basePath="/judge" event="RIXON 26" status="JUDGING" judge={{ name: 'Amira Reyes', seat: 1, panelSize: 3 }}>
      <h1>Judging desk</h1>
    </Shell>
  </MemoryRouter>)
  const nav = within(screen.getByRole('navigation', { name: 'Judge workspace' }))
  expect(nav.getAllByRole('link').map(link => link.textContent)).toEqual(['Desk', 'Teams', 'Leaderboard'])
  expect(nav.getByRole('link', { name: current, current: 'page' })).toBeDefined()
  expect(screen.getByText('RIXON 26')).toBeDefined()
  expect(screen.queryByRole('button', { name: /RIXON 26/ })).toBeNull()
  expect(screen.getByText('Judging open')).toBeDefined()
  expect(screen.getByText('Amira Reyes')).toBeDefined()
  expect(screen.getByText('Judge')).toBeDefined()
})

it('offers sign-out, guards the pending action and reports errors', () => {
  const signOut = vi.fn()
  const { rerender } = render(<AccountMenu name="Amira Reyes" detail="Judge" signOut={signOut} />)
  const trigger = screen.getByRole('button', { name: 'Amira Reyes, Judge' })
  fireEvent.click(trigger)
  fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))
  expect(signOut).toHaveBeenCalledOnce()
  rerender(<AccountMenu name="Amira Reyes" detail="Judge" signOut={signOut} signOutPending />)
  expect(trigger.getAttribute('aria-busy')).toBe('true')
  fireEvent.click(trigger)
  fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out', description: 'Signing out…' }))
  expect(signOut).toHaveBeenCalledOnce()
  rerender(<AccountMenu name="Amira Reyes" detail="Judge" signOut={signOut} signOutError />)
  expect(screen.getByRole('alert').textContent).toBe('Sign-out failed. Try again.')
})
