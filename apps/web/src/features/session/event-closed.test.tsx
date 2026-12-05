// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { routes as dashboardRoutes } from '../dashboard-live/route'
import { JudgeFrame } from './judge-frame'

const session: CurrentSession = {
  user: { id: 'af671bee-a624-44e9-8001-000000000001', displayName: 'Amira', role: 'JUDGE' },
  csrfToken: 'test-session-token-for-a-browser-fixture',
  expiresAt: '2026-12-05T23:59:59.000Z',
}

const endedMessage = 'RIXON 26 has ended. Thank you for judging.'

function TestRoutes() {
  return useRoutes([
    ...dashboardRoutes,
    { path: '/judge/frame-test', element: <JudgeFrame>{() => <h1>Judging desk</h1>}</JudgeFrame> },
    { path: '/sign-in', element: <h1>Sign in</h1> },
  ])
}

function show(message: string, code = 'EVENT_NOT_CURRENT', logout = vi.fn(async () => new Response(null, { status: 204 })), path = '/judge') {
  const fetch = vi.fn(async (url: string, options: RequestInit) => {
    if (url === '/api/session' && options.method === 'DELETE') return logout()
    if (url === '/api/session') return Response.json(session)
    if (url === '/api/judge/dashboard' || url === '/api/judge/teams') return Response.json({ error: { code, message } }, { status: 403 })
    throw new Error(`Unexpected request: ${url}`)
  })
  vi.stubGlobal('fetch', fetch)
  const client = new QueryClient()
  render(<QueryClientProvider client={client}>
    <MemoryRouter initialEntries={[path]}>
      <TestRoutes />
    </MemoryRouter>
  </QueryClientProvider>)
  return fetch
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Judge event closure', () => {
  it.each([
    [endedMessage, 'This event has ended', 'RIXON 26'],
    ["The wait has ended summit hasn't opened yet.", "This event hasn't opened yet", 'The wait has ended summit'],
  ])('shows the event name and refusal message for %s', async (message, heading, eventName) => {
    show(message)
    expect(await screen.findByRole('heading', { name: heading, level: 1 })).toBeDefined()
    expect(screen.getByText(eventName)).toBeDefined()
    expect(screen.getByText(`${message} For a new event, the organizer gives you a new judge ID.`)).toBeDefined()
    expect(screen.queryByRole('heading', { name: 'Judging desk' })).toBeNull()
  })

  it('signs out using the session token and returns to sign in', async () => {
    const fetch = show(endedMessage)
    fireEvent.click(await screen.findByRole('button', { name: 'Back to sign in' }))
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeDefined()
    expect(fetch).toHaveBeenCalledWith('/api/session', expect.objectContaining({
      method: 'DELETE',
      headers: { 'X-CSRF-Token': session.csrfToken },
    }))
  })

  it('allows a retry if signing out fails', async () => {
    const logout = vi.fn(async () => new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
    show(endedMessage, 'EVENT_NOT_CURRENT', logout)
    const back = await screen.findByRole('button', { name: 'Back to sign in' })
    fireEvent.click(back)
    expect((await screen.findByRole('alert')).textContent).toContain('Could not sign out')
    fireEvent.click(back)
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeDefined()
  })

  it('shows the same closure screen on pages using the judge frame', async () => {
    show(endedMessage, 'EVENT_NOT_CURRENT', undefined, '/judge/frame-test')
    expect(await screen.findByRole('heading', { name: 'This event has ended' })).toBeDefined()
  })

  it('keeps the default error view for another 403 code', async () => {
    show('You are not assigned to this competition.', 'NOT_ASSIGNED')
    expect(await screen.findByRole('heading', { name: 'Competition unavailable' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Back to sign in' })).toBeNull()
  })
})
