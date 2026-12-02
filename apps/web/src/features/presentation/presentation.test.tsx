// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { PresentationPage } from './presentation'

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
afterEach(cleanup)

it('brings the next team on stage and reports the updated presenter to the organizer', async () => {
  const send = vi.fn(async () => ({ ...view, currentTeamId: 'd' }))
  render(<PresentationPage view={view} send={send} />)

  expect(screen.getByText('On stage · Pitch 03 of 4')).toBeDefined()
  expect(screen.getByRole('heading', { name: 'Gamma' })).toBeDefined()
  expect(screen.getByText('Gamma project')).toBeDefined()
  expect(screen.queryByText(/timer|countdown|\d+:\d{2}/i)).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Bring Delta on stage' }))

  expect(send).toHaveBeenCalledWith({ type: 'presenter', command: { action: 'next' } })
  expect((await screen.findByRole('status')).textContent).toBe('Delta is on stage. Judges see it within 4 seconds.')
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
  expect(within(panel).getByText('6 of 12 ballots in')).toBeDefined()
  expect(within(panel).getByText('Seat 2')).toBeDefined()
  expect(within(panel).getByText('Owes 02')).toBeDefined()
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
  expect(screen.getByText(/Closing unlocks when every team has three/)).toBeDefined()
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
  expect(screen.getByRole('link', { name: 'View Results' }).getAttribute('href')).toBe('/organizer/results')
  fireEvent.click(screen.getByRole('button', { name: 'Reopen judging' }))
  const reopen = screen.getByRole('dialog', { name: 'Reopen judging' })
  fireEvent.click(within(reopen).getByRole('button', { name: 'Reopen judging' }))
  expect(send).toHaveBeenLastCalledWith({ type: 'lifecycle', command: { action: 'reopen' } })
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
})
