// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import type { EventSummary } from '@pitchrank/contracts/events'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { ApiError } from '../../shared/http/client'
import { eventPaths } from '../organizer-event/event-api'
import { PresentationPage } from './presentation'
import { routes } from './route'

const judges = [
  { id: 'j1', name: 'Amira', seat: 1 },
  { id: 'j2', name: 'Bilal', seat: 2 },
  { id: 'j3', name: 'Chloe', seat: 3 },
]

function team(id: string, name: string, pitchOrder: number, submitted: string[] = []): Presentation['teams'][number] {
  return {
    id, name, project: name + ' project', pitchOrder,
    ballots: judges.map(judge => ({ judgeId: judge.id, status: submitted.includes(judge.id) ? 'SUBMITTED' : 'NOT_STARTED' })),
  }
}

const view: Presentation = {
  competitionId: 'event', name: 'RIXON 26', status: 'JUDGING', currentTeamId: 'c', judges,
  teams: [
    team('a', 'Alpha', 1, ['j1', 'j2', 'j3']),
    team('b', 'Beta', 2, ['j1', 'j3']),
    team('c', 'Gamma', 3, ['j1']),
    team('d', 'Delta', 4),
  ],
  required: 12, submitted: 6,
}

const complete: Presentation = {
  ...view,
  submitted: view.required,
  teams: view.teams.map(team => ({ ...team, ballots: team.ballots.map(ballot => ({ ...ballot, status: 'SUBMITTED' })) })),
}

beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    } },
  })
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function renderPresentation(data: Presentation, send = vi.fn(async (): Promise<Presentation | void> => {})) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 404 })))
  const client = new QueryClient()
  const page = (value: Presentation) => <QueryClientProvider client={client}><MemoryRouter>
    <PresentationPage view={value} send={send} />
  </MemoryRouter></QueryClientProvider>
  const result = render(page(data))
  return { send, rerender: (value: Presentation) => result.rerender(page(value)) }
}

it('advances, clears from the stage menu, and searches the jump dialog', async () => {
  const { send } = renderPresentation(view)
  fireEvent.click(screen.getByRole('button', { name: 'Bring Delta on stage' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'presenter', command: { action: 'next' } })
  await screen.findByText(/Delta is on stage/)
  fireEvent.click(screen.getByRole('button', { name: 'More stage actions' }))
  fireEvent.click(screen.getByRole('menuitem', { name: /Clear stage/ }))
  expect(send).toHaveBeenLastCalledWith({ type: 'presenter', command: { action: 'select', teamId: null } })
  await screen.findByText('Stage cleared.')
  fireEvent.click(screen.getByRole('button', { name: 'Jump to…' }))
  const jump = within(screen.getByRole('dialog', { name: 'Jump to a team' }))
  fireEvent.change(jump.getByRole('searchbox'), { target: { value: 'Alpha' } })
  expect(jump.getAllByRole('listitem')).toHaveLength(1)
  expect(jump.getByText('3/3 in')).toBeDefined()
  fireEvent.click(jump.getByRole('button', { name: /Alpha/ }))
  expect(send).toHaveBeenLastCalledWith({ type: 'presenter', command: { action: 'select', teamId: 'a' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('shows write errors next to the stage controls', async () => {
  renderPresentation(view, vi.fn(async () => { throw new ApiError(409, 'EVENT_NOT_CURRENT', 'Stage update failed.') }))
  fireEvent.click(screen.getByRole('button', { name: 'Bring Delta on stage' }))
  expect((await screen.findByRole('alert')).textContent).toBe('Stage update failed.')
})

it('lists only judges with owed ballots and names their teams', () => {
  renderPresentation(view)
  const owed = within(screen.getByRole('list', { name: 'Judges with owed ballots' }))
  expect(owed.getByText('Bilal')).toBeDefined()
  expect(owed.getByText('Beta', { exact: false })).toBeDefined()
  expect(owed.queryByText('Amira')).toBeNull()
  expect(owed.queryByText('Chloe')).toBeNull()
  expect(screen.getByText('2 judges are up to date')).toBeDefined()
  const strip = within(screen.getByRole('region', { name: 'Run of show' }))
  expect(strip.getByRole('link', { name: '02 Beta' }).getAttribute('href')).toBe('/organizer/events/event/teams?team=b')
})

it('explains the close lock, then confirms the lifecycle write when full', async () => {
  const { send, rerender } = renderPresentation(view)
  const ballots = within(screen.getByRole('region', { name: 'Ballots' }))
  const action = ballots.getByRole<HTMLButtonElement>('button', { name: 'Close judging · 6 ballots to go' })
  expect(action.disabled).toBe(true)
  expect(ballots.getByText(/It unlocks when all 12 ballots are in/)).toBeDefined()
  rerender(complete)
  fireEvent.click(ballots.getByRole('button', { name: 'Close judging' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Close judging' }))
  expect(send).not.toHaveBeenCalled()
  expect(dialog.getByText(/publishes final results/)).toBeDefined()
  fireEvent.click(dialog.getByRole('button', { name: 'Close judging' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'lifecycle', command: { action: 'close' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('retains reopen confirmation for a completed current view', async () => {
  const { send } = renderPresentation({ ...complete, status: 'COMPLETED' })
  fireEvent.click(screen.getByRole('button', { name: 'Reopen judging' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Reopen judging' }))
  fireEvent.click(dialog.getByRole('button', { name: 'Reopen judging' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'lifecycle', command: { action: 'reopen' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

const date = '2026-12-04T12:00:00.000Z'
const current: EventSummary = {
  id: '9e9ff8f0-8b52-4b54-81e5-9db4a17b70d3', name: 'City Startup Final', edition: '2026', status: 'JUDGING',
  isCurrent: true, createdAt: date, startedAt: date, completedAt: null,
  teamCount: 5, activeTeamCount: 4, judgeCount: 3, activeCriterionCount: 2, tracks: [], submittedBallots: 6,
  requiredBallots: 12, winnerTeamName: null,
}
const upcoming: EventSummary = {
  ...current, id: 'b2b7c518-4974-40b7-835d-6989e065fd78', name: 'Regional Final', status: 'SETUP',
  isCurrent: false, startedAt: null, teamCount: 0, activeTeamCount: 0, requiredBallots: 0, submittedBallots: 0,
}

function renderControlRoom(path: string, events: EventSummary[]) {
  const lastTeamId = 'c1332334-c0a1-4086-8143-527fb82eb7da'
  const liveView: Presentation = {
    ...view, competitionId: current.id, name: current.name, currentTeamId: lastTeamId,
    judges: judges.map((judge, i) => ({ ...judge, id: `ae3ab862-7a40-407f-8b6f-a1702596700${i}` })),
    teams: view.teams.map((team, i) => ({
      ...team,
      id: team.id === view.currentTeamId ? lastTeamId : `867ab728-4bef-4754-b27c-e99f5868fb8${i}`,
      ballots: team.ballots.map((ballot, j) => ({ ...ballot, judgeId: `ae3ab862-7a40-407f-8b6f-a1702596700${j}` })),
    })),
  }
  const fetchMock = vi.fn(async (url: string) => {
    if (url === '/api/session') return Response.json({
      user: { id: '2675dd85-c907-4904-9219-2236f061227a', displayName: 'Organizer', role: 'ORGANIZER' },
      csrfToken: 'test-organizer-csrf-token-32-chars', expiresAt: date,
    })
    if (url === '/api/organizer/events') return Response.json(events)
    const event = events.find(item => url === '/api' + eventPaths(item.id).controlRoom)
    if (event) return Response.json(event)
    if (url === '/api/organizer/presentation') return Response.json(liveView)
    throw new Error('Unexpected request to ' + url)
  })
  vi.stubGlobal('fetch', fetchMock)
  const router = createMemoryRouter([
    ...routes,
    { path: '/organizer/events', element: <h1>Events</h1> },
    { path: '/organizer/events/:eventId/teams', element: <h1>Teams</h1> },
    { path: '/organizer/events/:eventId/results', element: <h1>Results</h1> },
  ], {
    initialEntries: [path],
  })
  render(<QueryClientProvider client={new QueryClient()}><RouterProvider router={router} /></QueryClientProvider>)
  return { router, fetchMock }
}

it('redirects the organizer entry to the current event and renders the stage and close panel', async () => {
  const { router } = renderControlRoom('/organizer', [current, upcoming])
  expect(await screen.findByRole('heading', { name: /Gamma/ })).toBeDefined()
  expect(screen.getByRole('heading', { level: 1, name: /Gamma/ })).toBeDefined()
  expect(screen.getByRole('region', { name: 'Ballots' })).toBeDefined()
  expect(router.state.location.pathname).toBe(eventPaths(current.id).controlRoom)
})

it('redirects the organizer entry to Events when no event exists', async () => {
  const { router } = renderControlRoom('/organizer', [])
  expect(await screen.findByRole('heading', { name: 'Events' })).toBeDefined()
  expect(router.state.location.pathname).toBe('/organizer/events')
})

it('opens the checklist for a non-current Setup event without requesting presentation data', async () => {
  const { router, fetchMock } = renderControlRoom(eventPaths(upcoming.id).controlRoom, [current, upcoming])
  expect(await screen.findByRole('heading', { name: 'Get Regional Final ready' })).toBeDefined()
  expect(router.state.location.pathname).toBe(eventPaths(upcoming.id).controlRoom)
  expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('/api/organizer/presentation')
})

it('opens Results for a completed past event without requesting presentation data', async () => {
  const past = { ...upcoming, status: 'COMPLETED' as const, startedAt: date, completedAt: date }
  const { router, fetchMock } = renderControlRoom(eventPaths(past.id).controlRoom, [current, past])
  expect(await screen.findByRole('heading', { name: 'Results' })).toBeDefined()
  expect(router.state.location.pathname).toBe(eventPaths(past.id).results)
  expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('/api/organizer/presentation')
})

it.each([1, 8, 20])('renders all %i judge columns and filters complete rows', size => {
  const panel = Array.from({ length: size }, (_, index) => ({ id: `judge-${index}`, name: `Judge ${index + 1}`, seat: index + 1 }))
  const full = panel.map(judge => ({ judgeId: judge.id, status: 'SUBMITTED' as const }))
  const staged = panel.map((judge, index) => ({
    judgeId: judge.id, status: index === size - 1 ? 'NOT_STARTED' as const : 'SUBMITTED' as const,
  }))
  const teams = [
    { ...view.teams[0]!, ballots: full },
    { ...view.teams[1]!, ballots: staged },
  ]
  renderPresentation({
    ...view, judges: panel, teams, currentTeamId: teams[1]!.id, required: 2 * size, submitted: 2 * size - 1,
  })
  expect(screen.getAllByRole('columnheader', { name: /^Judge / })).toHaveLength(size)
  expect(within(screen.getByRole('row', { name: /Beta/ })).getByText(`${size - 1}/${size}`)).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Missing only 1' }))
  expect(screen.queryByRole('row', { name: /Alpha/ })).toBeNull()
  expect(screen.getByRole('row', { name: /Beta/ })).toBeDefined()
})
