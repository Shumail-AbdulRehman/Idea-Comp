// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import type { EventSummary } from '@pitchrank/contracts/events'
import { routes } from './route'

const csrfToken = 'test-organizer-csrf-token-for-events'
const listPath = '/api/organizer/events'
const live: EventSummary = {
  id: 'af671bee-a624-44e9-8001-000000000027',
  name: 'RIXON 27',
  edition: 'Software entry',
  status: 'JUDGING',
  isCurrent: true,
  createdAt: '2026-12-02T12:00:00.000Z',
  startedAt: '2026-12-04T12:00:00.000Z',
  completedAt: null,
  teamCount: 20,
  activeTeamCount: 19,
  judgeCount: 3,
  activeCriterionCount: 10,
  tracks: [],
  highestCriterionPoints: 5,
  submittedBallots: 33,
  requiredBallots: 57,
  winnerTeamName: null,
}
const setup: EventSummary = {
  ...live,
  id: 'af671bee-a624-44e9-8001-000000000028',
  name: 'Health-Tech Sprint',
  edition: 'Spring cohort',
  status: 'SETUP',
  isCurrent: false,
  createdAt: '2026-12-04T12:00:00.000Z',
  startedAt: null,
  teamCount: 6,
  activeTeamCount: 6,
  judgeCount: 0,
  activeCriterionCount: 6,
  highestCriterionPoints: 10,
  submittedBallots: 0,
  requiredBallots: 18,
}
const past: EventSummary = {
  ...live,
  id: 'af671bee-a624-44e9-8001-000000000026',
  name: 'RIXON 26',
  status: 'COMPLETED',
  isCurrent: false,
  createdAt: '2026-12-01T12:00:00.000Z',
  completedAt: '2026-12-03T12:00:00.000Z',
  submittedBallots: 57,
  winnerTeamName: 'ShipLane',
}
const created: EventSummary = {
  ...setup,
  id: 'af671bee-a624-44e9-8001-000000000029',
  name: 'Fintech Demo Day',
  edition: 'Early stage',
  createdAt: '2026-12-05T12:00:00.000Z',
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

function EventsRoutes() {
  return useRoutes([...routes, {
    path: '/organizer/events/' + created.id,
    element: <h1>Event setup</h1>,
  }, {
    path: '/organizer/events/' + setup.id,
    element: <h1>Setup event landing</h1>,
  }])
}

function renderEvents(events = [live, setup, past]) {
  let list = events
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/session') return Response.json({
      user: { id: live.id, displayName: 'Organizer', role: 'ORGANIZER' },
      csrfToken,
      expiresAt: '2026-12-07T12:00:00.000Z',
    })
    if (url === listPath && init?.method !== 'POST') return Response.json(list)
    if (init?.method === 'POST') {
      if (url === listPath) {
        const newEvent = list.length ? created : { ...created, isCurrent: true }
        list = [...list, newEvent]
        return Response.json(newEvent, { status: 201 })
      }
    }
    throw new Error('Unexpected request to ' + url)
  })
  vi.stubGlobal('fetch', fetchMock)
  const queryClient = new QueryClient()
  render(<QueryClientProvider client={queryClient}>
    <MemoryRouter initialEntries={['/organizer/events']}><EventsRoutes /></MemoryRouter>
  </QueryClientProvider>)
  return fetchMock
}

it('shows all four current stats and links every event row to its event root', async () => {
  renderEvents()
  const current = within(await screen.findByRole('region', { name: live.name }))
  for (const [label, count] of Object.entries({ Teams: '19 active of 20', Judges: '3', Criteria: '10', Ballots: '33 of 57' })) {
    expect(current.getByText(label).nextElementSibling?.textContent).toBe(count)
  }
  expect(current.getByRole('link', { name: 'Open control room' }).getAttribute('href'))
    .toBe('/organizer/events/' + live.id)
  const table = within(screen.getByRole('table', { name: 'All events' }))
  for (const event of [live, setup, past]) {
    expect(table.getByRole('link', { name: event.name }).getAttribute('href')).toBe('/organizer/events/' + event.id)
  }
  expect(table.getByText('33 of 57 ballots')).toBeDefined()
  expect(table.getByText('Needs judges')).toBeDefined()
  expect(table.getByText('ShipLane')).toBeDefined()
  expect(table.queryByRole('button', { name: 'Make current' })).toBeNull()
  fireEvent.click(table.getByRole('link', { name: setup.name }))
  expect(await screen.findByRole('heading', { name: 'Setup event landing' })).toBeDefined()
})

it('offers setup for a current Setup event with judges', async () => {
  renderEvents([{ ...setup, isCurrent: true, judgeCount: 1 }, past])
  expect(await screen.findByRole('link', { name: 'Open setup' })).toBeDefined()
  expect(screen.getByText('Ready to judge')).toBeDefined()
})

it('creates an event from a selected criteria source and opens Setup', async () => {
  const fetchMock = renderEvents()
  fireEvent.click(await screen.findByRole('button', { name: 'New event' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New event' }))
  expect(dialog.getByRole('option', { name: 'Copy from Health-Tech Sprint (6 criteria)' })).toBeDefined()
  fireEvent.change(dialog.getByRole('combobox', { name: 'Judging criteria' }), { target: { value: setup.id } })
  fireEvent.change(dialog.getByRole('textbox', { name: 'Event name' }), { target: { value: ' Fintech Demo Day ' } })
  fireEvent.change(dialog.getByRole('textbox', { name: 'Edition (optional)' }), { target: { value: 'Early stage' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Create event' }))
  expect(await screen.findByRole('heading', { name: 'Event setup' })).toBeDefined()
  expect(fetchMock).toHaveBeenCalledWith(listPath, expect.objectContaining({
    method: 'POST',
    headers: expect.objectContaining({ 'X-CSRF-Token': csrfToken }),
    body: JSON.stringify({ name: created.name, edition: created.edition, criteriaSource: { type: 'copy', eventId: setup.id } }),
  }))
})

it('keeps the dialog open and focuses the empty name field', async () => {
  const fetchMock = renderEvents()
  fireEvent.click(await screen.findByRole('button', { name: 'New event' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New event' }))
  fireEvent.click(dialog.getByRole('button', { name: 'Create event' }))
  expect(dialog.getByRole('alert').textContent).toBe('Enter an event name.')
  expect(document.activeElement).toBe(dialog.getByRole('textbox', { name: 'Event name' }))
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
})

it('creates an event with trimmed tracks in order after rejecting duplicates and removing a track', async () => {
  const fetchMock = renderEvents()
  fireEvent.click(await screen.findByRole('button', { name: 'New event' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New event' }))
  const track = dialog.getByRole('textbox', { name: 'Tracks (optional)' })
  const add = dialog.getByRole('button', { name: 'Add track' })
  fireEvent.change(dialog.getByRole('textbox', { name: 'Event name' }), { target: { value: created.name } })
  fireEvent.change(track, { target: { value: ' Software ' } })
  fireEvent.keyDown(track, { key: 'Enter' })
  fireEvent.change(track, { target: { value: 'software' } })
  fireEvent.click(add)
  expect(dialog.getByRole('alert').textContent).toBe('Track names must be unique.')
  fireEvent.change(track, { target: { value: 'Hardware' } })
  fireEvent.click(add)
  fireEvent.change(track, { target: { value: 'Climate' } })
  fireEvent.click(add)
  fireEvent.click(dialog.getByRole('button', { name: 'Remove Hardware' }))
  fireEvent.change(track, { target: { value: ' Education ' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Create event' }))
  expect(await screen.findByRole('heading', { name: 'Event setup' })).toBeDefined()
  const body = fetchMock.mock.calls.find(([url, init]) => url === listPath && init?.method === 'POST')?.[1]?.body
  expect(JSON.parse(String(body)).tracks).toEqual(['Software', 'Climate', 'Education'])
})

it('creates a first event without criteria from the empty state', async () => {
  const fetchMock = renderEvents([])
  const empty = within(await screen.findByRole('region', { name: 'No events yet' }))
  expect(screen.queryByRole('table')).toBeNull()
  fireEvent.click(empty.getByRole('button', { name: 'New event' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New event' }))
  expect(dialog.getByRole<HTMLSelectElement>('combobox').value).toBe('')
  fireEvent.change(dialog.getByRole('textbox', { name: 'Event name' }), { target: { value: created.name } })
  fireEvent.click(dialog.getByRole('button', { name: 'Create event' }))
  expect(await screen.findByRole('heading', { name: 'Event setup' })).toBeDefined()
  expect(fetchMock).toHaveBeenCalledWith(listPath, expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({ name: created.name, criteriaSource: { type: 'none' } }),
  }))
})
