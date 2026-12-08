// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import type { EventSummary } from '@pitchrank/contracts/events'
import { eventPaths } from '../organizer-event/event-api'
import { routes } from '../presentation/route'

const date = '2026-12-07T12:00:00.000Z'
const csrfToken = 'test-organizer-csrf-token-for-setup'
const setup: EventSummary = {
  id: 'ae79a942-6170-4d5d-8f77-27bc1575cee4', name: 'Startup Finals', edition: 'Demo',
  status: 'SETUP', isCurrent: true, createdAt: date, startedAt: null, completedAt: null,
  activeTeamCount: 0, teamCount: 0, judgeCount: 0, activeCriterionCount: 0, tracks: [],
  submittedBallots: 0, requiredBallots: 0, winnerTeamName: null,
}
const ready: EventSummary = {
  ...setup, activeTeamCount: 1, teamCount: 1, judgeCount: 1, activeCriterionCount: 1, highestCriterionPoints: 5,
}
const live: EventSummary = { ...ready, status: 'JUDGING', startedAt: date }
const other: EventSummary = { ...live, id: 'ae79a942-6170-4d5d-8f77-27bc1575cee5', name: 'City Demo Day' }
const root = eventPaths(setup.id).controlRoom
const organizer = { id: '023de644-a184-4198-9907-3fd28b9e9d35', displayName: 'Organizer', role: 'ORGANIZER' }
const teamId = '023de644-a184-4198-9907-3fd28b9e9d37'
const staged = {
  competitionId: setup.id, name: setup.name, status: 'JUDGING', currentTeamId: teamId,
  teams: [{ id: teamId, name: 'ReLoop', project: 'Materials exchange', pitchOrder: 1, ballots: [] }],
  judges: [], required: 1, submitted: 0,
}

beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.removeAttribute('open') } },
  })
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })

function open(initial: EventSummary, current?: EventSummary) {
  let event = initial
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/session') return Response.json({ user: organizer, csrfToken, expiresAt: date })
    if (url === '/api/organizer/events') return Response.json(current ? [current, event] : [event])
    if (url === '/api' + root) return Response.json(event)
    if (url === '/api/organizer/presentation') return Response.json(staged)
    if (url === '/api/organizer/presentation/lifecycle' && init?.method === 'POST') {
      event = live
      return Response.json(staged)
    }
    if (url === '/api/organizer/criteria/' + event.id) return Response.json({
      eventId: event.id, status: 'SETUP', editable: 'full', maximumPerJudge: 5,
      criteria: [{ id: teamId, name: 'Impact', maxPoints: 5, displayOrder: 1, description: null }],
    })
    return new Response(null, { status: 404 })
  })
  vi.stubGlobal('fetch', fetchMock)
  const router = createMemoryRouter([...routes, {
    path: root + '/results', element: <h1>Results landing</h1>,
  }], { initialEntries: [root] })
  render(<QueryClientProvider client={new QueryClient()}><RouterProvider router={router} /></QueryClientProvider>)
  return fetchMock
}

it('shows a single next step and a locked start for an empty event', async () => {
  open({ ...setup, isCurrent: false })
  const steps = within(await screen.findByRole('region', { name: 'Setup steps' }))
  expect(steps.getAllByRole('listitem')).toHaveLength(5)
  expect(steps.getAllByText('Next step')).toHaveLength(1)
  expect(steps.queryByText('Done')).toBeNull()
  expect(steps.getByRole<HTMLButtonElement>('button', { name: 'Start judging' }).disabled).toBe(true)
  expect(steps.getByRole('link', { name: 'Add team' }).getAttribute('href')).toBe(root + '/teams')
})

it('shows the current judging event by name as the reason setup cannot take over', async () => {
  open({ ...ready, isCurrent: false, judgeCount: 0 }, other)
  const steps = within(await screen.findByRole('region', { name: 'Setup steps' }))
  expect(steps.getAllByText('Done')).toHaveLength(2)
  expect(steps.getAllByText('Next step')).toHaveLength(1)
  expect(steps.getByText('City Demo Day is judging. This unlocks when City Demo Day closes.')).toBeDefined()
  expect(steps.getByRole<HTMLButtonElement>('button', { name: 'Make current' }).disabled).toBe(true)
  expect(steps.getByRole<HTMLButtonElement>('button', { name: 'Start judging' }).disabled).toBe(true)
})

it('starts judging only after confirmation and shows the control room from the same root', async () => {
  const fetchMock = open(ready)
  const steps = within(await screen.findByRole('region', { name: 'Setup steps' }))
  expect(steps.getAllByText('Done')).toHaveLength(4)
  expect(steps.getAllByText('Next step')).toHaveLength(1)
  fireEvent.click(steps.getByRole('button', { name: 'Start judging' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Start judging' }))
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
  fireEvent.click(dialog.getByRole('button', { name: 'Start judging' }))
  expect(await screen.findByRole('heading', { name: /ReLoop/ })).toBeDefined()
  expect(fetchMock).toHaveBeenCalledWith('/api/organizer/presentation/lifecycle', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ action: 'start' }),
  }))
})

it('opens control for a judging event and redirects a completed event to results', async () => {
  open(live)
  expect(await screen.findByRole('heading', { name: /ReLoop/ })).toBeDefined()
  cleanup()
  const fetchMock = open({ ...live, status: 'COMPLETED', completedAt: date })
  expect(await screen.findByRole('heading', { name: 'Results landing' })).toBeDefined()
  expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('/api/organizer/presentation')
})
