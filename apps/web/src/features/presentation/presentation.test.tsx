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

const ready: Presentation = {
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

it('brings the next team on stage and reports the updated presenter to the organizer', async () => {
  const send = vi.fn(async () => ({ ...view, currentTeamId: 'd' }))
  render(<PresentationPage view={view} send={send} />)

  expect(screen.getByText('On stage · Pitch 03 of 4')).toBeDefined()
  expect(screen.getByRole('heading', { name: 'Gamma' })).toBeDefined()
  expect(screen.getByText('Gamma project')).toBeDefined()
  expect(screen.queryByText(/timer|countdown|\d+:\d{2}/i)).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Bring Delta on stage' }))

  expect(send).toHaveBeenCalledWith({ type: 'presenter', command: { action: 'next' } })
  await waitFor(() => expect(screen.getByRole('status').textContent).toBe('Delta is on stage. Judges see it within 4 seconds.'))
})

it('offers previous, clear and an explicit team jump', async () => {
  const send = vi.fn(async () => {})
  render(<PresentationPage view={view} send={send} />)

  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'presenter', command: { action: 'previous' } })
  await waitFor(() => expect((screen.getByRole('button', { name: 'Clear stage' }) as HTMLButtonElement).disabled).toBe(false))
  fireEvent.click(screen.getByRole('button', { name: 'Clear stage' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'presenter', command: { action: 'select', teamId: null } })
  await waitFor(() => expect((screen.getByRole('button', { name: 'Jump to…' }) as HTMLButtonElement).disabled).toBe(false))

  fireEvent.click(screen.getByRole('button', { name: 'Jump to…' }))
  const dialog = screen.getByRole('dialog', { name: 'Jump to a team' })
  expect(within(dialog).getAllByRole('listitem')).toHaveLength(view.teams.length)
  expect((within(dialog).getByRole('button', { name: /Gamma/ }) as HTMLButtonElement).disabled).toBe(true)
  fireEvent.click(within(dialog).getByRole('button', { name: /Alpha/ }))

  expect(send).toHaveBeenLastCalledWith({ type: 'presenter', command: { action: 'select', teamId: 'a' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('shows a visible reason beside stage controls that cannot be used', () => {
  render(<PresentationPage view={{ ...view, currentTeamId: null, teams: [] }} send={vi.fn()} />)
  for (const [name, reason] of [
    ['Previous', 'No previous pitch.'], ['Clear stage', 'Stage already clear.'], ['Jump to…', 'No teams in the order.'],
  ] as const) {
    const action = screen.getByRole<HTMLButtonElement>('button', { name })
    expect(action.disabled).toBe(true)
    expect(document.getElementById(action.getAttribute('aria-describedby') ?? '')).toBe(screen.getByText(reason))
  }
})

it('shows the failure inline and leaves the toast hidden when bringing a team on stage fails', async () => {
  const send = vi.fn(async () => { throw new Error('The stage could not be updated.') })
  render(<PresentationPage view={view} send={send} />)

  fireEvent.click(screen.getByRole('button', { name: 'Bring Delta on stage' }))

  expect((await screen.findByRole('alert')).textContent).toBe('The stage could not be updated.')
  expect(screen.queryByRole('status')).toBeNull()
  expect((screen.getByRole('button', { name: 'Bring Delta on stage' }) as HTMLButtonElement).disabled).toBe(false)
})

it('shows judge progress, debts for earlier pitches and a working ballot filter', () => {
  render(<PresentationPage view={view} send={vi.fn()} />)

  const panel = screen.getByRole('region', { name: 'Judges' })
  expect(screen.queryByText(/seat/i)).toBeNull()
  expect(within(panel).getByText('Owes 1').getAttribute('title')).toBe('Pitches 02')
  expect(within(panel).getAllByText('Up to date')).toHaveLength(2)
  const progress = within(panel).getByRole('progressbar', { name: 'Submissions by Bilal' }) as HTMLProgressElement
  expect([progress.value, progress.max]).toEqual([1, 4])

  const alpha = screen.getByRole('row', { name: /Alpha/ })
  expect(within(alpha).getByText('3/3')).toBeDefined()
  const beta = screen.getByRole('row', { name: /Beta/ })
  expect(within(beta).getByText('Owed')).toBeDefined()
  const gamma = screen.getByRole('row', { name: /Gamma/ })
  expect(gamma.hasAttribute('data-on-stage')).toBe(true)
  expect(within(gamma).getByText('On stage')).toBeDefined()
  expect(within(gamma).getAllByText('Not yet')).toHaveLength(2)

  fireEvent.click(screen.getByRole('button', { name: 'Missing only' }))
  expect(screen.queryByRole('row', { name: /Alpha/ })).toBeNull()
  expect(screen.getByRole('row', { name: /Beta/ })).toBeDefined()
  expect(screen.getByRole('row', { name: /Delta/ })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'All teams' }))
  expect(screen.getByRole('row', { name: /Alpha/ })).toBeDefined()
})

it('keeps closing locked with an explanation until every ballot is submitted, then asks for confirmation', async () => {
  const send = vi.fn(async () => {})
  const { rerender } = render(<PresentationPage view={view} send={send} />)
  const close = screen.getByRole('button', { name: 'Close judging' }) as HTMLButtonElement

  expect(close.disabled).toBe(true)
  const progress = within(screen.getByRole('region', { name: 'Ballot progress' }))
  expect(progress.getByRole('heading').textContent).toBe('6 of 12 ballots in')
  expect(progress.getByRole('button', { name: 'Close judging' })).toBe(close)
  expect(progress.getByText(/6 ballots are still missing/)).toBeDefined()
  expect(document.getElementById(close.getAttribute('aria-describedby')!)?.textContent).toMatch(/haven’t finished pitching/)
  expect(screen.queryByRole('button', { name: /unlock/i })).toBeNull()

  rerender(<PresentationPage view={ready} send={send} />)
  fireEvent.click(screen.getByRole('button', { name: 'Close judging' }))
  const dialog = screen.getByRole('dialog', { name: 'Close judging' })
  expect(send).not.toHaveBeenCalled()
  expect(within(dialog).getByText(/makes the standings final/)).toBeDefined()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Close judging' }))

  expect(send).toHaveBeenCalledWith({ type: 'lifecycle', command: { action: 'close' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

it('retains the start action in setup and links to results after closing', async () => {
  const send = vi.fn(async () => {})
  const { rerender } = render(<MemoryRouter><PresentationPage view={{ ...view, status: 'SETUP' }} send={send} /></MemoryRouter>)

  expect(screen.queryByRole('button', { name: 'Bring Delta on stage' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Start judging' }))
  const start = screen.getByRole('dialog', { name: 'Start judging' })
  fireEvent.click(within(start).getByRole('button', { name: 'Start judging' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'lifecycle', command: { action: 'start' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

  rerender(<MemoryRouter><PresentationPage view={{ ...ready, status: 'COMPLETED' }} send={send} /></MemoryRouter>)
  expect(screen.getByRole('link', { name: 'View Results' }).getAttribute('href')).toBe('/organizer/events/event/results')
  fireEvent.click(screen.getByRole('button', { name: 'Reopen judging' }))
  const reopen = screen.getByRole('dialog', { name: 'Reopen judging' })
  fireEvent.click(within(reopen).getByRole('button', { name: 'Reopen judging' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'lifecycle', command: { action: 'reopen' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})

const date = '2026-12-04T12:00:00.000Z'
const current: EventSummary = {
  id: '9e9ff8f0-8b52-4b54-81e5-9db4a17b70d3', name: 'City Startup Final', edition: '2026', status: 'JUDGING',
  isCurrent: true, createdAt: date, startedAt: date, completedAt: null,
  teamCount: 5, activeTeamCount: 4, judgeCount: 3, activeCriterionCount: 2, submittedBallots: 6,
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
  expect(await screen.findByRole('heading', { name: 'Gamma' })).toBeDefined()
  expect(screen.getByRole('heading', { level: 1, name: 'Control room' })).toBeDefined()
  expect(screen.getByRole('region', { name: 'Ballot progress' })).toBeDefined()
  expect(router.state.location.pathname).toBe(eventPaths(current.id).controlRoom)
})

it('redirects the organizer entry to Events when no event exists', async () => {
  const { router } = renderControlRoom('/organizer', [])
  expect(await screen.findByRole('heading', { name: 'Events' })).toBeDefined()
  expect(router.state.location.pathname).toBe('/organizer/events')
})

it('opens Teams for a non-current Setup event without requesting presentation data', async () => {
  const { router, fetchMock } = renderControlRoom(eventPaths(upcoming.id).controlRoom, [current, upcoming])
  expect(await screen.findByRole('heading', { name: 'Teams' })).toBeDefined()
  expect(router.state.location.pathname).toBe(eventPaths(upcoming.id).teams)
  expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('/api/organizer/presentation')
})

it('opens Results for a completed past event without requesting presentation data', async () => {
  const past = { ...upcoming, status: 'COMPLETED' as const, startedAt: date, completedAt: date }
  const { router, fetchMock } = renderControlRoom(eventPaths(past.id).controlRoom, [current, past])
  expect(await screen.findByRole('heading', { name: 'Results' })).toBeDefined()
  expect(router.state.location.pathname).toBe(eventPaths(past.id).results)
  expect(fetchMock.mock.calls.map(([url]) => url)).not.toContain('/api/organizer/presentation')
})

it('shows the API message when judging cannot start', async () => {
  const message = 'Add at least one active criterion before starting judging.'
  const send = vi.fn(async () => { throw new ApiError(409, 'SETUP_INCOMPLETE', message) })
  render(<PresentationPage view={{ ...view, status: 'SETUP' }} send={send} />)
  fireEvent.click(screen.getByRole('button', { name: 'Start judging' }))
  const dialog = screen.getByRole('dialog', { name: 'Start judging' })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Start judging' }))
  expect((await within(dialog).findByRole('alert')).textContent).toBe(message)
})

it.each([1, 7, 14])('uses all %i judges for progress, matrix and closing', size => {
  const panel = Array.from({ length: size }, (_, index) => ({ id: `judge-${index}`, name: `Judge ${index + 1}`, seat: index + 1 }))
  const complete = panel.map(judge => ({ judgeId: judge.id, status: 'SUBMITTED' as const }))
  const staged = panel.map((judge, index) => ({
    judgeId: judge.id, status: index === size - 1 ? 'NOT_STARTED' as const : 'SUBMITTED' as const,
  }))
  const teams = [
    { ...view.teams[0]!, ballots: complete },
    { ...view.teams[1]!, ballots: staged },
  ]
  render(<PresentationPage view={{
    ...view, judges: panel, teams, currentTeamId: teams[1]!.id, required: 2 * size, submitted: 2 * size - 1,
  }} send={vi.fn()} />)
  const progress = within(screen.getByRole('region', { name: 'Ballot progress' }))
  expect(progress.getByRole('heading').textContent).toBe(`${2 * size - 1} of ${2 * size} ballots in`)
  expect(progress.getByRole<HTMLButtonElement>('button', { name: 'Close judging' }).disabled).toBe(true)
  const list = screen.getByRole('list', { name: 'Judge ballot progress' })
  expect(list.hasAttribute('data-scrollable')).toBe(size > 8)
  expect(within(list).getAllByRole('listitem')).toHaveLength(size)
  expect(screen.getAllByRole('columnheader', { name: /^Judge / })).toHaveLength(size)
  expect(within(screen.getByRole('row', { name: /Beta/ })).getByText(`${size - 1}/${size}`)).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Missing only' }))
  expect(screen.queryByRole('row', { name: /Alpha/ })).toBeNull()
  expect(screen.getByRole('row', { name: /Beta/ })).toBeDefined()
  expect(screen.queryByText(/seat/i)).toBeNull()
})
