// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CreateEventInput, EventSummary } from '@pitchrank/contracts/events'
import { eventPaths, useCreateEvent, useEvents, useMakeCurrent, useOrganizerEvent } from './event-api'

const past: EventSummary = {
  id: 'af671bee-a624-44e9-8001-000000000026', name: 'RIXON 26', edition: 'Software entry', status: 'COMPLETED',
  isCurrent: false, createdAt: '2026-12-01T12:00:00.000Z', startedAt: '2026-12-02T12:00:00.000Z', completedAt: '2026-12-03T12:00:00.000Z',
  teamCount: 12, activeTeamCount: 12, judgeCount: 3, activeCriterionCount: 10, tracks: [], submittedBallots: 36, requiredBallots: 36, winnerTeamName: 'FieldSense',
}
const next: EventSummary = {
  id: 'af671bee-a624-44e9-8001-000000000027', name: 'RIXON 27', edition: null, status: 'SETUP',
  isCurrent: false, createdAt: '2026-12-04T12:00:00.000Z', startedAt: null, completedAt: null,
  teamCount: 0, activeTeamCount: 0, judgeCount: 0, activeCriterionCount: 0, tracks: [], submittedBallots: 0, requiredBallots: 0, winnerTeamName: null,
}
const csrf = 'test-organizer-csrf-token'

function queryWrapper(path = '/organizer/events', pattern = path) {
  const client = new QueryClient()

  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path={pattern} element={children} /></Routes>
      </MemoryRouter>
    </QueryClientProvider>
  }
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('Organizer event API', () => {
  it('builds five page paths rooted at the event ID', () => {
    const base = `/organizer/events/${past.id}`
    expect(eventPaths(past.id)).toEqual({ controlRoom: base, teams: `${base}/teams`, judges: `${base}/judges`, criteria: `${base}/criteria`, results: `${base}/results` })
  })

  it('loads the event named by the URL and the current event separately', async () => {
    const current = { ...next, isCurrent: true }
    const listPath = '/api/organizer/events'
    const detailPath = `${listPath}/${past.id}`
    const fetchMock = vi.fn(async (url: string) => {
      if (url === listPath) return Response.json([current, past])
      if (url === detailPath) return Response.json(past)
      throw new Error(`Unexpected URL ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(useOrganizerEvent, {
      wrapper: queryWrapper(eventPaths(past.id).results, '/organizer/events/:eventId/results'),
    })

    await waitFor(() => expect(result.current).toMatchObject({ eventId: past.id, event: past, currentEvent: current }))
    expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual([listPath, detailPath])
  })

  it('supplies the event list summary while the detail request is pending', async () => {
    const listPath = '/api/organizer/events'
    const detailPath = listPath + '/' + past.id
    const fetchMock = vi.fn((url: string) => url === listPath
      ? Promise.resolve(Response.json([past])) : new Promise<Response>(() => {}))
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(useOrganizerEvent, {
      wrapper: queryWrapper(eventPaths(past.id).teams, '/organizer/events/:eventId/teams'),
    })

    await waitFor(() => expect(result.current.cachedEvent).toEqual(past))
    expect(result.current.eventQuery.isPending).toBe(true)
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain(detailPath)
  })

  it('creates an event with a CSRF-protected POST and refreshes the list', async () => {
    const payload: CreateEventInput = { name: 'RIXON 27', criteriaSource: { type: 'copy', eventId: past.id } }
    const current = { ...past, isCurrent: true }
    let list = [current]
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url !== '/api/organizer/events') throw new Error(`Unexpected URL ${url}`)
      if (init?.method !== 'POST') return Response.json(list)
      list = [current, next]
      return Response.json(next, { status: 201 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(() => ({ events: useEvents(), create: useCreateEvent(csrf) }), { wrapper: queryWrapper() })

    await waitFor(() => expect(result.current.events.data).toEqual([current]))
    await act(async () => expect(await result.current.create.mutateAsync(payload)).toEqual(next))
    expect(fetchMock).toHaveBeenCalledWith('/api/organizer/events', expect.objectContaining({
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: JSON.stringify(payload),
    }))
    await waitFor(() => expect(result.current.events.data).toEqual([current, next]))
  })

  it('makes an event current with a CSRF-protected POST and refreshes the list and the selected summary', async () => {
    const listPath = '/api/organizer/events'
    const detailPath = `${listPath}/${next.id}`
    let current = { ...past, isCurrent: true }
    let selected = next
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url === listPath) return Response.json([current, selected].sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent)))
      if (url === detailPath) return Response.json(selected)
      if (url === `${detailPath}/current` && init?.method === 'POST') {
        current = past
        selected = { ...next, isCurrent: true }
        return Response.json(selected)
      }
      throw new Error(`Unexpected URL ${url}`)
    })
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(() => ({ context: useOrganizerEvent(), makeCurrent: useMakeCurrent(csrf) }), {
      wrapper: queryWrapper(eventPaths(next.id).criteria, '/organizer/events/:eventId/criteria'),
    })

    await waitFor(() => expect(result.current.context).toMatchObject({ event: next, currentEvent: current }))
    await act(async () => expect(await result.current.makeCurrent.mutateAsync(next.id)).toEqual(selected))
    expect(fetchMock).toHaveBeenCalledWith(`${detailPath}/current`, expect.objectContaining({
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf }, body: '{}',
    }))
    await waitFor(() => expect(result.current.context).toMatchObject({ event: selected, currentEvent: selected }))
  })
})
