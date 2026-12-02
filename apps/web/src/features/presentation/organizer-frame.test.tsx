// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OrganizerFrame, OrganizerShell } from './organizer-frame'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Organizer frame', () => {
  it('shows the four destinations with Results current on its route', () => {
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
