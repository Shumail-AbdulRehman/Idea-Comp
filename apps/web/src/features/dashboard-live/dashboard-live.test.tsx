// @vitest-environment jsdom
import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fixtureDashboard, fixtureTeams } from '../dashboard/dashboard.fixture'
import { dashboardQuery } from './dashboard-query'
import { routes } from './route'

vi.mock('../../shared/http/refresh', () => ({ eventRefresh: { refetchInterval: 30 } }))

function show() {
  const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function Router() { return useRoutes(routes) }
  render(<QueryClientProvider client={queries}>
    <MemoryRouter initialEntries={['/judge']}><Router /></MemoryRouter>
  </QueryClientProvider>)
  return queries
}

afterEach(() => {
  cleanup()
  focusManager.setFocused(undefined)
  vi.unstubAllGlobals()
})

const session = {
  user: { id: 'af671bee-a624-44e9-8001-000000000001', displayName: 'Amira', role: 'JUDGE' },
  csrfToken: 'test-session-token-for-a-browser-fixture', expiresAt: '2026-12-02T23:59:59.000Z',
}

describe('Protected Judge Dashboard', () => {
  it('reads the roster and updates the shared dashboard query on the next HTTP poll', async () => {
    focusManager.setFocused(true)
    let dashboard = fixtureDashboard
    const fetch = vi.fn(async (url: string) => {
      if (url === '/api/session') return Response.json(session)
      if (url === '/api/judge/teams') return Response.json(fixtureTeams)
      return Response.json(dashboard)
    })
    vi.stubGlobal('fetch', fetch)
    const queries = show()
    await screen.findByRole('heading', { name: 'CivicDesk' })
    expect(screen.getByRole('link', { name: 'Pitch 6, Pocketbook, upcoming' })).toBeDefined()
    expect(queries.getQueryData(dashboardQuery(session.user.id).queryKey)).toEqual(fixtureDashboard)
    dashboard = { ...fixtureDashboard, presenter: null }
    expect(await screen.findByRole('heading', { name: 'Stage is clear' })).toBeDefined()
    expect(fetch.mock.calls.filter(([url]) => url === '/api/judge/dashboard').length).toBeGreaterThanOrEqual(2)
  })

  it.each([
    ['/api/judge/dashboard', 'Could not load the judging desk'],
    ['/api/judge/teams', 'Could not load the run of show'],
  ])('offers a retry if %s cannot load', async (failedPath, errorTitle) => {
    focusManager.setFocused(false)
    let attempts = 0
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url === '/api/session') return Response.json(session)
      if (url === failedPath && ++attempts === 1) return Response.json({ error: { code: 'UNKNOWN' } }, { status: 503 })
      return Response.json(url === '/api/judge/teams' ? fixtureTeams : fixtureDashboard)
    }))
    show()
    expect(await screen.findByRole('heading', { name: errorTitle })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'CivicDesk' })).toBeDefined()
  })
})
