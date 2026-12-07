// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { Standings } from '@pitchrank/contracts/standings'
import { Leaderboard } from './leaderboard'

afterEach(cleanup)

type Team = Standings['teams'][number]
const pending = { state: 'PENDING' } as const
const hidden = { state: 'HIDDEN', points: 49 } as const
const visible = (points: number) => ({ state: 'VISIBLE' as const, points })
const team = (id: string, name: string, project: string, pitchOrder: number, overrides: Partial<Team> = {}): Team => ({
  id, name, project, pitchOrder, rank: null, total: null, percentage: null, submitted: 0,
  scores: [{ judgeId: 'j', score: pending }, { judgeId: 'k', score: pending }, { judgeId: 'l', score: pending }],
  ...overrides,
})
const alpha = team('a', 'Team Alpha', 'Farm planning', 1, {
  rank: 1, total: 135, percentage: 90, submitted: 3,
  scores: [{ judgeId: 'j', score: visible(44) }, { judgeId: 'k', score: visible(46) }, { judgeId: 'l', score: visible(45) }],
})
const nexus: Team = { ...alpha, id: 'n', name: 'Team Nexus', project: 'Healthcare', pitchOrder: 2 }
const orbit = team('o', 'Team Orbit', 'Grid', 3, {
  rank: 2, total: 90, percentage: 60, submitted: 3,
  scores: [{ judgeId: 'j', score: visible(41) }, { judgeId: 'k', score: hidden }, { judgeId: 'l', score: pending }],
})
const nova = team('z', 'Team Nova', 'Transit', 4, {
  submitted: 1,
  scores: [{ judgeId: 'j', score: pending }, { judgeId: 'k', score: hidden }, { judgeId: 'l', score: pending }],
})
const vector = team('v', 'Team Vector', 'Training', 5, {
  submitted: 2,
  scores: [{ judgeId: 'j', score: visible(38) }, { judgeId: 'k', score: visible(33) }, { judgeId: 'l', score: pending }],
})
const civic = team('c', 'Team Civic', 'Records', 6)
const local = team('l', 'Team Local', 'Delivery', 7)
const data: Standings = {
  competitionId: 'event', name: 'RIXON 26', status: 'JUDGING', maximum: 150, expectedBallots: 21, submittedBallots: 12,
  panel: [
    { id: 'j', name: 'Judge', seat: 1, viewer: true },
    { id: 'k', name: 'Owen Flores', seat: 2, viewer: false },
    { id: 'l', name: 'Tess Ross', seat: 3, viewer: false },
  ],
  teams: [alpha, nexus, orbit, nova, vector, civic, local],
}
const presenter: DashboardData['presenter'] = { ...civic, ballotStatus: 'NOT_STARTED' }

function board(standings = data) {
  return <MemoryRouter><Leaderboard standings={standings} presenter={presenter} /></MemoryRouter>
}

function row(list: HTMLElement, name: string) {
  return within(list).getByText(name).closest('li')!
}

it('labels shared ranks and displays ranked scores against one maximum', () => {
  render(board())
  const ranked = screen.getByRole('list', { name: 'Ranked 3' })
  expect(within(ranked).getAllByText('tied', { exact: true })).toHaveLength(2)
  expect(row(ranked, alpha.name).querySelector('.pr-board-bar span')).toHaveStyle({ width: '90%' })
  expect(row(ranked, nexus.name).querySelector('.pr-board-bar span')).toHaveStyle({ width: '90%' })
  expect(row(ranked, orbit.name).querySelector('.pr-board-bar span')).toHaveStyle({ width: '60%' })
  expect(screen.getByText('Combined score, common scale to 150')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Ballots submitted' })).toHaveAttribute('value', '12')
})

it('shows only points marked visible in standings, including in the compact disclosure', () => {
  render(board())
  const ranked = screen.getByRole('list', { name: 'Ranked 3' })
  const first = row(ranked, alpha.name)
  expect(first).toHaveTextContent('You 44')
  expect(first).toHaveTextContent('OF 46')
  expect(first).toHaveTextContent('TR 45')
  const limited = row(ranked, orbit.name)
  expect(limited).toHaveTextContent('You 41')
  expect(limited.querySelector('details')).toHaveTextContent('You 41')
  expect(limited).not.toHaveTextContent(/OF|TR|49/)
  expect(screen.getByRole('list', { name: 'Awaiting ballots 4' })).not.toHaveTextContent('49')
})

it('shows four awaiting reasons and links an overdue ballot to its scorecard', () => {
  render(board())
  const awaiting = screen.getByRole('list', { name: 'Awaiting ballots 4' })
  const missing = within(row(awaiting, nova.name))
  expect(missing.getByRole('link', { name: 'Your ballot is missing' })).toHaveAttribute('href', '/judge/evaluate/z')
  const dots = missing.getByRole('img', { name: '1 of 3 ballots in' })
  expect(dots.children).toHaveLength(3)
  expect(dots.querySelectorAll('[data-submitted]')).toHaveLength(1)
  expect(row(awaiting, vector.name)).toHaveTextContent('2 of 3 in')
  expect(row(awaiting, civic.name)).toHaveTextContent('On stage now')
  expect(row(awaiting, local.name)).toHaveTextContent('Not pitched yet')
})

it('filters ranked and awaiting teams and searches by team or pitch', () => {
  render(board())
  fireEvent.click(screen.getByRole('button', { name: 'Ranked 3' }))
  expect(screen.getByRole('list', { name: 'Ranked 3' })).toBeInTheDocument()
  expect(screen.queryByText(nova.name)).toBeNull()
  const search = screen.getByRole('searchbox', { name: 'Search teams' })
  fireEvent.change(search, { target: { value: ' aLPhA ' } })
  expect(screen.getByRole('list', { name: 'Ranked 1' })).toHaveTextContent(alpha.name)
  expect(screen.getByText('tied')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Awaiting 4' }))
  expect(screen.getByRole('status')).toHaveTextContent('No teams match your search.')
  fireEvent.change(search, { target: { value: 'Pitch 04' } })
  expect(screen.getByRole('list', { name: 'Awaiting ballots 1' })).toHaveTextContent(nova.name)
  expect(screen.queryByText(alpha.name)).toBeNull()
  expect(screen.queryByText(civic.name)).toBeNull()
  fireEvent.change(search, { target: { value: 'Garden' } })
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
  expect(screen.getByRole('list', { name: 'Ranked 3' })).toBeInTheDocument()
  expect(screen.getByRole('list', { name: 'Awaiting ballots 4' })).toBeInTheDocument()
})

it('keeps existing row order and DOM nodes while applying refresh data', () => {
  const view = render(board())
  const before = row(screen.getByRole('list', { name: 'Ranked 3' }), alpha.name)
  const promoted = { ...nova, total: 147, rank: 1, submitted: 3 }
  const refreshedAlpha = { ...alpha, rank: 2 }
  view.rerender(board({ ...data, teams: [promoted, nexus, refreshedAlpha, orbit, local, civic, vector] }))
  const ranked = screen.getByRole('list', { name: 'Ranked 4' })
  const rows = within(ranked).getAllByRole('listitem')
  expect(rows[0]).toHaveTextContent(nova.name)
  expect(rows[1]).toBe(before)
  expect(rows[1]).toHaveTextContent('Rank 2')
  expect(rows[2]).toHaveTextContent(nexus.name)
  const awaiting = within(screen.getByRole('list', { name: 'Awaiting ballots 3' })).getAllByRole('listitem')
  expect(awaiting[0]).toHaveTextContent(vector.name)
  expect(awaiting[1]).toHaveTextContent(civic.name)
  expect(awaiting[2]).toHaveTextContent(local.name)
})

it('says the standings are provisional while judging is open and final once it closes', () => {
  render(board())
  expect(screen.getByText('Provisional. A team is ranked once every judge has submitted.')).toBeInTheDocument()
  cleanup()
  render(board({ ...data, status: 'COMPLETED' }))
  expect(screen.getByText('Final. Judging has closed and every ballot is counted.')).toBeInTheDocument()
  expect(screen.queryByText(/Provisional/)).not.toBeInTheDocument()
})

it.each([1, 7, 20])('shows the actual progress for a panel of %i', (size) => {
  const panel = Array.from({ length: size }, (_, index) => ({
    id: 'judge-' + index, name: 'Panel Judge', seat: index + (size === 7 ? 2 : 1), viewer: index === 0,
  }))
  const submitted = size - 1
  render(board({ ...data, panel, teams: [{
    ...nova, submitted,
    scores: panel.map((judge, index) => ({ judgeId: judge.id, score: index ? hidden : pending })),
  }] }))
  expect(screen.queryByText(/\bJ\d+\b|\bthree\b/i)).toBeNull()
  if (size > 7) {
    expect(screen.getByText('19 of 20 in')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /ballots in/ })).toBeNull()
  } else {
    const dots = screen.getByRole('img', { name: `${submitted} of ${size} ballots in` })
    expect(dots.children).toHaveLength(size)
    expect(dots.querySelectorAll('[data-submitted]')).toHaveLength(submitted)
  }
})
