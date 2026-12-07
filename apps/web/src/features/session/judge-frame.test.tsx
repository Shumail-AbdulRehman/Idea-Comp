// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { JudgeFrame } from './judge-frame'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('uses the shared judge chrome across routes and counts only pitched, unsubmitted teams', async () => {
  const id = 'af671bee-a624-44e9-8001-000000000026'
  const ahead = { id: 'af671bee-a624-44e9-8001-000000000001', name: 'North Hub', project: 'Campus transit', pitchOrder: 1 }
  const stage = { id: 'af671bee-a624-44e9-8001-000000000002', name: 'West Hub', project: 'Transit planner', pitchOrder: 2 }
  const next = { id: 'af671bee-a624-44e9-8001-000000000003', name: 'South Hub', project: 'Accessibility map', pitchOrder: 3 }
  const data: Record<string, unknown> = {
    '/api/session': {
      user: { id, displayName: 'Amira Reyes', role: 'JUDGE' },
      csrfToken: 'test-session-token-for-a-browser-fixture', expiresAt: '2026-12-02T23:59:59.000Z',
    },
    '/api/judge/dashboard': {
      viewer: { name: 'Amira Reyes', role: 'JUDGE', seat: 1, panelSize: 3 },
      event: { id, name: 'RIXON 26', status: 'JUDGING', criterionCount: 10 },
      presenter: { ...stage, ballotStatus: 'NOT_STARTED' },
      progress: { total: 3, submitted: 0, untouched: 3 }, upcoming: [next], recent: [],
    },
    '/api/judge/teams': {
      competitionId: id, panelSize: 3,
      teamSummaries: [ahead, stage, next].map(team => ({ ...team, ballotStatus: 'NOT_STARTED', panelSubmitted: 0 })),
    },
  }
  vi.stubGlobal('fetch', vi.fn(async (url: string) => Response.json(data[url])))
  const router = createMemoryRouter([
    { path: '/judge', element: <JudgeFrame>{() => <h1>On stage</h1>}</JudgeFrame> },
    { path: '/judge/teams', element: <JudgeFrame>{() => <h1>Team list</h1>}</JudgeFrame> },
  ], { initialEntries: ['/judge'] })
  render(<QueryClientProvider client={new QueryClient()}><RouterProvider router={router} /></QueryClientProvider>)
  const bar = await screen.findByRole('banner')
  const nav = within(screen.getByRole('navigation', { name: 'Judge workspace' }))
  expect(nav.getByRole('link', { name: 'Desk', current: 'page' })).toBeDefined()
  expect(nav.getByRole('link', { name: 'Leaderboard' })).toBeDefined()
  expect(await nav.findByText('1 owed')).toBeDefined()
  expect(screen.queryByRole('button', { name: /RIXON/ })).toBeNull()
  fireEvent.click(nav.getByRole('link', { name: /^Teams/ }))
  expect(await screen.findByRole('heading', { name: 'Team list' })).toBeDefined()
  expect(screen.getByRole('banner')).toBe(bar)
  expect(nav.getByRole('link', { name: /^Teams/, current: 'page' })).toBeDefined()
})
