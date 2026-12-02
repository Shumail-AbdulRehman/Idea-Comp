// @vitest-environment jsdom
import { QueryClient, QueryClientProvider, focusManager } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fixtureDashboard } from '../dashboard/dashboard.fixture'
import { routes } from './route'

vi.mock('../../shared/http/refresh', () => ({ eventRefresh: { refetchInterval: 30 } }))

function show() {
  const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function Router() { return useRoutes(routes) }
  render(<QueryClientProvider client={queries}>
    <MemoryRouter initialEntries={['/judge']}><Router /></MemoryRouter>
  </QueryClientProvider>)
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
  it('loads the authenticated view and updates its presenter on the next HTTP poll', async () => {
    focusManager.setFocused(true)
    let dashboard = fixtureDashboard
    const fetch = vi.fn(async (url: string) => Response.json(url.endsWith('/session') ? session : dashboard))
    vi.stubGlobal('fetch', fetch)
    show()
    await screen.findByRole('heading', { name: 'Team Nova' })
    dashboard = { ...fixtureDashboard, presenter: null }
    expect(await screen.findByRole('heading', { name: 'No team on stage' })).toBeDefined()
    expect(fetch.mock.calls.filter(([url]) => url === '/api/judge/dashboard').length).toBeGreaterThanOrEqual(2)
  })

  it('offers a retry if competition data cannot load', async () => {
    focusManager.setFocused(false)
    let attempts = 0
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.endsWith('/session')) return Response.json(session)
      return ++attempts === 1 ? Response.json({ error: { code: 'UNKNOWN' } }, { status: 503 }) : Response.json(fixtureDashboard)
    }))
    show()
    const retry = await screen.findByRole('button', { name: 'Try again' })
    fireEvent.click(retry)
    expect(await screen.findByRole('heading', { name: 'Team Nova' })).toBeDefined()
  })
})
