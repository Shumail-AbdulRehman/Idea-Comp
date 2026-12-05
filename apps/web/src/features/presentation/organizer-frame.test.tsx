// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EventSummary } from '@pitchrank/contracts/events'
import { OrganizerFrame, OrganizerShell } from './organizer-frame'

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
  it('shows four event tabs and a guarded Make current action on a non-current Setup event', () => {
    const setup: EventSummary = { ...past, status: 'SETUP', startedAt: null, completedAt: null }
    const base = `/organizer/events/${setup.id}`
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value(this: HTMLDialogElement) { this.setAttribute('open', '') },
    })
    render(<QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[`${base}/teams`]}>
        <OrganizerShell event={setup} currentEvent={live}><h1>Teams</h1></OrganizerShell>
      </MemoryRouter>
    </QueryClientProvider>)

    const nav = within(screen.getByRole('navigation', { name: 'Event workspace' }))
    expect(nav.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Teams', `${base}/teams`], ['Judges', `${base}/judges`],
      ['Criteria', `${base}/criteria`], ['Results', `${base}/results`],
    ])
    expect(nav.getByRole('link', { name: 'Teams', current: 'page' })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Make current' }))
    const dialog = within(screen.getByRole('dialog', { name: `Make ${setup.name} current?` }))
    expect(dialog.getByText(`${live.name} is still judging. Close judging before making ${setup.name} current.`)).toBeDefined()
    expect(dialog.getByRole('button', { name: 'Make current' }).hasAttribute('disabled')).toBe(true)
    expect(document.activeElement).toBe(dialog.getByRole('button', { name: `Keep ${live.name}` }))
  })

  it('marks a completed non-current event read only and keeps its four event tabs', () => {
    render(<MemoryRouter initialEntries={[`/organizer/events/${past.id}/results`]}>
      <OrganizerShell event={past} currentEvent={live}><h1>Final results</h1></OrganizerShell>
    </MemoryRouter>)

    expect(screen.getByText('Read only')).toBeDefined()
    expect(screen.queryByRole('note')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Control room' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Make current' })).toBeNull()
    const nav = within(screen.getByRole('navigation', { name: 'Event workspace' }))
    expect(nav.getByRole('link', { name: 'Results', current: 'page' })).toBeDefined()
    fireEvent.click(nav.getByRole('link', { name: 'Criteria' }))
    expect(nav.getByRole('link', { name: 'Criteria', current: 'page' })).toBeDefined()
  })

  it('omits the event header on the Events page', () => {
    render(<MemoryRouter initialEntries={['/organizer/events']}>
      <OrganizerShell><h1>Events</h1></OrganizerShell>
    </MemoryRouter>)

    expect(screen.getByRole('link', { name: 'Events', current: 'page' })).toBeDefined()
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
