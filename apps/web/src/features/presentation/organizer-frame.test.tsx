// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EventSummary } from '@pitchrank/contracts/events'
import { OrganizerFrame, OrganizerShell, PastEventTabs } from './organizer-frame'

const live: EventSummary = {
  id: 'af671bee-a624-44e9-8001-000000000027', name: 'RIXON 27', edition: 'Software entry', status: 'JUDGING',
  isCurrent: true, createdAt: '2026-12-04T12:00:00.000Z', startedAt: '2026-12-04T12:30:00.000Z', completedAt: null,
  teamCount: 20, activeTeamCount: 19, judgeCount: 3, activeCriterionCount: 10, submittedBallots: 33, requiredBallots: 57, winnerTeamName: null,
}
const past: EventSummary = {
  ...live, id: 'af671bee-a624-44e9-8001-000000000026', name: 'RIXON 26', status: 'COMPLETED', isCurrent: false,
  createdAt: '2026-12-01T12:00:00.000Z', startedAt: '2026-12-02T12:00:00.000Z', completedAt: '2026-12-03T12:00:00.000Z',
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Organizer frame', () => {
  it('keeps the four destinations for legacy callers', () => {
    render(<MemoryRouter initialEntries={['/organizer/results']}>
      <OrganizerShell event="Launchpad" status="COMPLETED"><h1>Final results</h1></OrganizerShell>
    </MemoryRouter>)
    const nav = within(screen.getByRole('navigation', { name: 'Organizer workspace' }))
    expect(nav.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Control room', '/organizer'],
      ['Teams', '/organizer/teams'],
      ['Judges', '/organizer/judges'],
      ['Results', '/organizer/results'],
    ])
    expect(nav.getByRole('link', { name: 'Results', current: 'page' })).toBeDefined()
    expect(screen.getByRole('status').textContent).toBe('Judging closed')
    expect(screen.getByText('Organizer')).toBeDefined()
  })

  it('shows five tabs under the judging event path, an event switcher, and an Admin identity', () => {
    const base = `/organizer/events/${live.id}`
    render(<MemoryRouter initialEntries={[`${base}/criteria`]}>
      <OrganizerShell event={live} currentEvent={live}>
        <h1>Judging criteria</h1>
        <PastEventTabs event={live} />
      </OrganizerShell>
    </MemoryRouter>)
    const nav = within(screen.getByRole('navigation', { name: 'Organizer workspace' }))
    expect(nav.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Control room', base], ['Teams', `${base}/teams`], ['Judges', `${base}/judges`],
      ['Criteria', `${base}/criteria`], ['Results', `${base}/results`],
    ])
    expect(nav.getByRole('link', { name: 'Criteria', current: 'page' })).toBeDefined()
    const switcher = screen.getByRole('link', { name: `Switch event, current: ${live.name}` })
    expect(switcher.getAttribute('href')).toBe('/organizer/events')
    expect(within(switcher).getByText('Software entry')).toBeDefined()
    expect(screen.getByRole('status').textContent).toBe('Judging open')
    expect(screen.getByText('Admin')).toBeDefined()
    expect(screen.queryByRole('navigation', { name: 'Past event' })).toBeNull()
  })

  it('puts a read-only banner and return link above a completed non-current event', () => {
    render(<MemoryRouter initialEntries={[`/organizer/events/${past.id}/results`]}>
      <OrganizerShell event={past} currentEvent={live}><h1>Final results</h1></OrganizerShell>
    </MemoryRouter>)

    const note = screen.getByRole('note')
    expect(note.textContent).toContain('RIXON 26 · Completed 3 Dec 2026 · Read only')
    expect(within(note).getByRole('link', { name: 'Back to RIXON 27' }).getAttribute('href')).toBe(`/organizer/events/${live.id}`)
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('links between the archived event sections and marks the active route', () => {
    const base = `/organizer/events/${past.id}`
    render(<MemoryRouter initialEntries={[`${base}/results`]}>
      <PastEventTabs event={past} />
    </MemoryRouter>)

    const nav = within(screen.getByRole('navigation', { name: 'Past event' }))
    expect(nav.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Results', `${base}/results`], ['Teams', `${base}/teams`],
      ['Judges', `${base}/judges`], ['Criteria', `${base}/criteria`],
    ])
    expect(nav.getByRole('link', { name: 'Results', current: 'page' })).toBeDefined()
    fireEvent.click(nav.getByRole('link', { name: 'Criteria' }))
    expect(nav.getByRole('link', { name: 'Criteria', current: 'page' })).toBeDefined()
  })

  it('uses the current event for the Events index and omits tabs when the list is empty', () => {
    const { rerender } = render(<MemoryRouter initialEntries={['/organizer/events']}>
      <OrganizerShell currentEvent={live}><h1>Events</h1></OrganizerShell>
    </MemoryRouter>)

    const nav = within(screen.getByRole('navigation', { name: 'Organizer workspace' }))
    expect(nav.getByRole('link', { name: 'Control room' }).getAttribute('href')).toBe(`/organizer/events/${live.id}`)

    rerender(<MemoryRouter initialEntries={['/organizer/events']}>
      <OrganizerShell><h1>Events</h1></OrganizerShell>
    </MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Switch event, current: No event' })).toBeDefined()
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('puts Sign out in the top bar account menu, like the judge shell', async () => {
    const session = {
      user: { id: 'af671bee-a624-44e9-8001-000000000009', displayName: 'Event organizer', role: 'ORGANIZER' },
      csrfToken: 'test-session-token-for-a-browser-fixture',
      expiresAt: '2026-12-02T23:59:59.000Z',
    }
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) =>
      init?.method === 'DELETE' ? new Response(null, { status: 204 }) : Response.json(session))
    vi.stubGlobal('fetch', fetchMock)
    render(<QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/organizer']}>
        <Routes>
          <Route path="/organizer" element={<OrganizerFrame>{() =>
            <OrganizerShell event="RIXON 26" status="SETUP"><h1>Control room</h1></OrganizerShell>}</OrganizerFrame>} />
          <Route path="/sign-in" element={<h1>Sign in</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>)

    const bar = await screen.findByRole('banner')
    const summary = within(bar).getByText('Event organizer').closest('summary')!
    expect(within(summary).getByText('Admin')).toBeDefined()
    fireEvent.click(summary)
    fireEvent.click(within(bar).getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeDefined()
    expect(fetchMock).toHaveBeenCalledWith('/api/session', expect.objectContaining({ method: 'DELETE' }))
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })

  it('redirects a judge session to the desk before rendering organizer content', async () => {
    const session = {
      user: { id: 'af671bee-a624-44e9-8001-000000000001', displayName: 'Amira Reyes', role: 'JUDGE' },
      csrfToken: 'test-session-token-for-a-browser-fixture',
      expiresAt: '2026-12-02T23:59:59.000Z',
    }
    const fetchSession = vi.fn(async () => Response.json(session))
    vi.stubGlobal('fetch', fetchSession)
    const renderOrganizer = vi.fn(() => <h1>Organizer only</h1>)
    const queries = new QueryClient()
    render(<QueryClientProvider client={queries}>
      <MemoryRouter initialEntries={['/organizer']}>
        <Routes>
          <Route path="/organizer" element={<OrganizerFrame>{renderOrganizer}</OrganizerFrame>} />
          <Route path="/judge" element={<h1>Judging desk</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>)

    expect(await screen.findByRole('heading', { name: 'Judging desk' })).toBeDefined()
    expect(fetchSession).toHaveBeenCalledWith('/api/session', expect.any(Object))
    expect(renderOrganizer).not.toHaveBeenCalled()
  })
})
