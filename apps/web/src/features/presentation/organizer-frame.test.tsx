// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, Route, RouterProvider, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EventSummary } from '@pitchrank/contracts/events'
import { MakeCurrentDialog, OrganizerFrame, OrganizerShell } from './organizer-frame'

const live: EventSummary = {
  id: 'af671bee-a624-44e9-8001-000000000027', name: 'RIXON 27', edition: 'Software entry', status: 'JUDGING',
  isCurrent: true, createdAt: '2026-12-04T12:00:00.000Z', startedAt: '2026-12-04T12:30:00.000Z', completedAt: null,
  teamCount: 20, activeTeamCount: 19, judgeCount: 3, activeCriterionCount: 10, tracks: [], submittedBallots: 33, requiredBallots: 57, winnerTeamName: null,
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
  it.each([
    ['SETUP', ['Setup', 'Teams20', 'Judges3', 'Criteria10']],
    ['JUDGING', ['Control room', 'Teams20', 'Judges3', 'Criteria10', 'Results']],
    ['COMPLETED', ['Results', 'Teams20', 'Judges3', 'Criteria10']],
  ] as const)('renders the %s destinations without a Make current header action', (status, expected) => {
    const event = { ...live, status }
    render(<MemoryRouter initialEntries={[`/organizer/events/${event.id}/teams`]}>
      <OrganizerShell event={event}><h1>Teams</h1></OrganizerShell>
    </MemoryRouter>)
    const nav = within(screen.getByRole('navigation', { name: 'Event workspace' }))
    expect(nav.getAllByRole('link').map(link => link.textContent)).toEqual(expected)
    expect(nav.getByRole('link', { name: /^Teams/, current: 'page' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Make current' })).toBeNull()
    if (status === 'COMPLETED') expect(screen.getByText('Read only')).toBeDefined()
  })

  it('retains the guarded Make current dialog for the setup checklist', () => {
    const setup: EventSummary = { ...past, status: 'SETUP', startedAt: null, completedAt: null }
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value(this: HTMLDialogElement) { this.setAttribute('open', '') },
    })
    render(<QueryClientProvider client={new QueryClient()}>
      <MakeCurrentDialog target={setup} currentEvent={live} csrfToken="test-session-token" onClose={vi.fn()} />
    </QueryClientProvider>)
    const dialog = within(screen.getByRole('dialog', { name: `Make ${setup.name} current?` }))
    expect(dialog.getByText(`${live.name} is still judging. Close judging before making ${setup.name} current.`)).toBeDefined()
    expect(dialog.getByRole('button', { name: 'Make current' }).hasAttribute('disabled')).toBe(true)
    expect(document.activeElement).toBe(dialog.getByRole('button', { name: `Keep ${live.name}` }))
  })

  it('uses the cached list for navigation while the event summary loads and keeps the same shell across routes', async () => {
    const client = new QueryClient()
    const base = '/organizer/events/' + live.id
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url === '/api/session') return Response.json({
        user: { id: past.id, displayName: 'Organizer', role: 'ORGANIZER' },
        csrfToken: 'test-session-token-for-a-browser-fixture', expiresAt: '2026-12-02T23:59:59.000Z',
      })
      if (url === '/api/organizer/events') return Response.json([live, past])
      return new Promise<Response>(() => {})
    }))
    const router = createMemoryRouter([
      { path: '/organizer/events/:eventId/teams', element: <OrganizerFrame>{() => <h1>Manage teams</h1>}</OrganizerFrame> },
      { path: '/organizer/events/:eventId/judges', element: <OrganizerFrame>{() => <h1>Manage judges</h1>}</OrganizerFrame> },
    ], { initialEntries: [base + '/teams'] })
    render(<QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>)

    const bar = await screen.findByRole('banner')
    const switcher = await screen.findByRole('button', { name: 'RIXON 27, Current event' })
    fireEvent.click(switcher)
    expect(screen.getByRole('menuitem', { name: /RIXON 26/ })).toBeDefined()
    expect(screen.getByRole('menuitem', { name: 'All events' })).toBeDefined()
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'All events' }), { key: 'Escape' })
    fireEvent.click(screen.getByRole('link', { name: /^Judges/ }))
    expect(await screen.findByRole('heading', { name: 'Manage judges' })).toBeDefined()
    expect(screen.getByRole('banner')).toBe(bar)
    expect(screen.getByRole('button', { name: 'RIXON 27, Current event' })).toBe(switcher)
  })

  it('omits the event header on the Events page', () => {
    render(<MemoryRouter initialEntries={['/organizer/events']}>
      <OrganizerShell><h1>Events</h1></OrganizerShell>
    </MemoryRouter>)

    fireEvent.click(screen.getByRole('button', { name: 'All events' }))
    expect(screen.getByRole('menuitem', { name: 'All events' })).toBeDefined()
    expect(screen.queryByRole('navigation', { name: 'Event workspace' })).toBeNull()
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).toBeNull()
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
            <OrganizerShell><h1>Control room</h1></OrganizerShell>}</OrganizerFrame>} />
          <Route path="/sign-in" element={<h1>Sign in</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>)

    const bar = await screen.findByRole('banner')
    const account = within(bar).getByRole('button', { name: 'Event organizer, Admin' })
    expect(within(account).getByText('Admin')).toBeDefined()
    fireEvent.click(account)
    fireEvent.click(within(bar).getByRole('menuitem', { name: 'Sign out' }))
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
