// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
    path: '/organizer/events/' + created.id + '/criteria',
    element: <h1>Event criteria</h1>,
  }, {
    path: '/organizer/events/' + setup.id,
    element: <h1>Setup event landing</h1>,
  }])
}

function renderEvents(events = [live, setup, past], mutate?: (url: string, init: RequestInit) => Response) {
  let list = events
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/session') return Response.json({
      user: { id: live.id, displayName: 'Organizer', role: 'ORGANIZER' },
      csrfToken,
      expiresAt: '2026-12-07T12:00:00.000Z',
    })
    if (url === listPath && init?.method !== 'POST') return Response.json(list)
    if (init?.method === 'POST') {
      if (mutate) return mutate(url, init)
      if (url === listPath) {
        const newEvent = list.length ? created : { ...created, isCurrent: true }
        list = [...list, newEvent]
        return Response.json(newEvent, { status: 201 })
      }
      if (url === listPath + '/' + setup.id + '/current') {
        const current = { ...setup, isCurrent: true }
        list = [current, { ...past, isCurrent: false }]
        return Response.json(current)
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

it('shows the current event first and links each other event name to its event page', async () => {
  renderEvents()
  const currentPanel = await screen.findByRole('region', { name: 'RIXON 27' })
  const otherEvents = screen.getByRole('region', { name: 'Other events' })
  expect(currentPanel.compareDocumentPosition(otherEvents) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  expect(within(currentPanel).getByText('Judging open')).toBeDefined()
  expect(within(currentPanel).getByText('Ballots').nextElementSibling?.textContent).toBe('33 of 57')
  expect(within(currentPanel).getByRole('link', { name: 'Open control room' }).getAttribute('href'))
    .toBe('/organizer/events/' + live.id)

  const setupRow = within(otherEvents).getByText('Health-Tech Sprint').closest('li')
  const pastRow = within(otherEvents).getByText('RIXON 26').closest('li')
  if (!setupRow || !pastRow) throw new Error('Expected both events in the list')
  expect(within(setupRow).getByText('Setup')).toBeDefined()
  expect(within(pastRow).getByText('Completed')).toBeDefined()
  expect(within(setupRow).getByRole('button', { name: 'Make current' })).toBeDefined()
  expect(within(setupRow).getByRole('link', { name: setup.name }).getAttribute('href'))
    .toBe('/organizer/events/' + setup.id)
  expect(within(pastRow).getByRole('link', { name: past.name }).getAttribute('href'))
    .toBe('/organizer/events/' + past.id)
})

it('uses one link for the event row and opens Make current without leaving Events', async () => {
  renderEvents()
  const list = within(await screen.findByRole('region', { name: 'Other events' }))
  const row = within(list.getByRole('link', { name: setup.name }).closest('li')!)
  expect(row.getAllByRole('link')).toHaveLength(1)
  fireEvent.click(row.getByRole('button', { name: 'Make current' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Make ' + setup.name + ' current?' }))
  expect(screen.getByRole('heading', { level: 1, name: 'Events' })).toBeDefined()
  fireEvent.click(dialog.getByRole('button', { name: 'Keep ' + live.name }))
  fireEvent.click(row.getByRole('link', { name: setup.name }))
  expect(await screen.findByRole('heading', { name: 'Setup event landing' })).toBeDefined()
})

it('creates an event using the selected criteria source and opens its Criteria page', async () => {
  const fetchMock = renderEvents()
  fireEvent.click(await screen.findByRole('button', { name: 'New event' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New event' }))
  expect(document.activeElement).toBe(dialog.getByRole('button', { name: 'Cancel' }))
  expect(dialog.getByRole('option', { name: 'Health-Tech Sprint · 6 criteria · 1–10' })).toBeDefined()
  expect(dialog.getByRole('option', { name: 'RIXON 26 · 10 criteria · 1–5' })).toBeDefined()
  expect(dialog.getByRole('option', { name: 'RIXON 27 · 10 criteria · 1–5' })).toBeDefined()
  fireEvent.change(dialog.getByRole('combobox', { name: 'Copy criteria from' }), { target: { value: setup.id } })
  fireEvent.change(dialog.getByRole('textbox', { name: 'Event name' }), { target: { value: ' Fintech Demo Day ' } })
  fireEvent.change(dialog.getByRole('textbox', { name: /Edition or track/ }), { target: { value: 'Early stage' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Create event' }))

  expect(await screen.findByRole('heading', { name: 'Event criteria' })).toBeDefined()
  expect(fetchMock).toHaveBeenCalledWith(listPath, expect.objectContaining({
    method: 'POST',
    headers: expect.objectContaining({ 'X-CSRF-Token': csrfToken }),
    body: JSON.stringify({ name: created.name, edition: created.edition, criteriaSource: { type: 'copy', eventId: setup.id } }),
  }))
})

it('keeps New event open with an inline error when the name is empty', async () => {
  const fetchMock = renderEvents()
  fireEvent.click(await screen.findByRole('button', { name: 'New event' }))
  const dialog = screen.getByRole('dialog', { name: 'New event' })
  const name = within(dialog).getByRole('textbox', { name: 'Event name' })
  fireEvent.change(name, { target: { value: '  ' } })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Create event' }))

  expect(dialog.hasAttribute('open')).toBe(true)
  expect(within(dialog).getByRole('alert').textContent?.trim()).toBe('Enter an event name.')
  expect(document.activeElement).toBe(name)
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
})

it('explains why Make current is disabled while the current event is judging', async () => {
  const fetchMock = renderEvents()
  const trigger = await screen.findByRole('button', { name: 'Make current' })
  expect(screen.getByText('After judging closes').id).toBe(trigger.getAttribute('aria-describedby'))
  fireEvent.click(trigger)
  const dialog = within(screen.getByRole('dialog', { name: 'Make Health-Tech Sprint current?' }))
  const confirm = dialog.getByRole<HTMLButtonElement>('button', { name: 'Make current' })
  expect(confirm.disabled).toBe(true)
  expect(dialog.getByText('Available once RIXON 27 is completed.').id).toBe(confirm.getAttribute('aria-describedby'))
  expect(document.activeElement).toBe(dialog.getByRole('button', { name: 'Keep RIXON 27' }))
  fireEvent.click(confirm)
  expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
})

it('makes a Setup event current when the previous event is completed', async () => {
  const fetchMock = renderEvents([{ ...past, isCurrent: true }, setup])
  fireEvent.click(await screen.findByRole('button', { name: 'Make current' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Make Health-Tech Sprint current?' }))
  expect(dialog.getByText(/replaces RIXON 26/)).toBeDefined()
  fireEvent.click(dialog.getByRole('button', { name: 'Make current' }))

  expect(await screen.findByRole('region', { name: 'Health-Tech Sprint' })).toBeDefined()
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(fetchMock).toHaveBeenCalledWith(listPath + '/' + setup.id + '/current', expect.objectContaining({
    method: 'POST',
    headers: expect.objectContaining({ 'X-CSRF-Token': csrfToken }),
  }))
})

it('keeps Make current open and shows the server refusal', async () => {
  renderEvents([{ ...past, isCurrent: true }, setup], () => Response.json({
    error: { code: 'EVENT_JUDGING', message: 'Another event is now judging.' },
  }, { status: 409 }))
  fireEvent.click(await screen.findByRole('button', { name: 'Make current' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Make Health-Tech Sprint current?' }))
  fireEvent.click(dialog.getByRole('button', { name: 'Make current' }))
  expect((await dialog.findByRole('alert')).textContent).toBe('Another event is now judging.')
})

it('opens Criteria when the first event is created from the empty state', async () => {
  const fetchMock = renderEvents([])
  const empty = within(await screen.findByRole('region', { name: 'No events yet' }))
  const switcher = screen.getByRole('button', { name: 'All events' })
  fireEvent.click(switcher)
  expect(screen.getByRole('menuitem', { name: 'All events' })).toBeDefined()
  fireEvent.keyDown(screen.getByRole('menuitem', { name: 'All events' }), { key: 'Escape' })
  expect(screen.getAllByRole('button', { name: 'New event' })).toHaveLength(1)
  fireEvent.click(empty.getByRole('button', { name: 'New event' }))
  const dialog = within(screen.getByRole('dialog', { name: 'New event' }))
  expect(dialog.getByRole<HTMLInputElement>('radio', { name: /Start with none/ }).checked).toBe(true)
  expect(dialog.queryByRole('combobox')).toBeNull()
  fireEvent.change(dialog.getByRole('textbox', { name: 'Event name' }), { target: { value: created.name } })
  fireEvent.click(dialog.getByRole('button', { name: 'Create event' }))

  expect(await screen.findByRole('heading', { name: 'Event criteria' })).toBeDefined()
  expect(fetchMock).toHaveBeenCalledWith(listPath, expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({ name: created.name, criteriaSource: { type: 'none' } }),
  }))
})
