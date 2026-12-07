// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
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

it('labels shared ranks and displays ranked totals against one maximum', () => {
  render(board())
  const ranked = screen.getByRole('list', { name: 'Ranked teams' })
  expect(within(ranked).getAllByText(/· tied/)).toHaveLength(2)
  for (const [entry, points] of [[alpha, 135], [nexus, 135], [orbit, 90]] as const) {
    const bar = within(ranked).getByRole('progressbar', { name: 'Score for ' + entry.name })
    expect(bar).toHaveAttribute('value', String(points))
    expect(bar).toHaveAttribute('max', '150')
    expect(row(ranked, entry.name)).toHaveTextContent(`${points} / 150`)
  }
})

it('keeps per-judge hidden scores out of both ranked and waiting rows', () => {
  render(board())
  expect(row(screen.getByRole('list', { name: 'Ranked teams' }), orbit.name)).not.toHaveTextContent(/49|Owen Flores/)
  expect(screen.getByRole('list', { name: 'Waiting for ballots' })).not.toHaveTextContent('49')
})

it('shows waiting ballot counts and offers Score only to judges with an owed ballot', () => {
  render(board())
  const awaiting = screen.getByRole('list', { name: 'Waiting for ballots' })
  const missing = within(row(awaiting, nova.name))
  expect(missing.getByRole('link', { name: 'Score Team Nova' })).toHaveAttribute('href', '/judge/evaluate/z')
  expect(missing.getByText('1 of 3 ballots in')).toBeInTheDocument()
  expect(row(awaiting, vector.name)).toHaveTextContent('You scored')
  expect(within(row(awaiting, vector.name)).queryByRole('link')).toBeNull()
  expect(row(awaiting, civic.name)).toHaveTextContent('On stage now')
  expect(within(row(awaiting, civic.name)).queryByRole('link')).toBeNull()
  expect(screen.queryByText(local.name)).toBeNull()
})

it('updates ranks in server order without replacing an existing team row', () => {
  const view = render(board())
  const before = row(screen.getByRole('list', { name: 'Ranked teams' }), alpha.name)
  const promoted = { ...nova, total: 147, rank: 1, submitted: 3 }
  const refreshedAlpha = { ...alpha, rank: 2 }
  view.rerender(board({ ...data, teams: [promoted, nexus, refreshedAlpha, orbit, local, civic, vector] }))
  const rows = within(screen.getByRole('list', { name: 'Ranked teams' })).getAllByRole('listitem')
  expect(rows[0]).toHaveTextContent(nexus.name)
  expect(rows[1]).toHaveTextContent(nova.name)
  expect(rows[2]).toBe(before)
  expect(rows[2]).toHaveTextContent('Rank 2')
})

it('uses Final and hides waiting actions once judging closes', () => {
  render(board({ ...data, status: 'COMPLETED' }))
  expect(screen.getByRole('heading', { name: 'Final' })).toBeInTheDocument()
  expect(screen.queryByRole('list', { name: 'Waiting for ballots' })).toBeNull()
})

it.each([1, 7, 20])('shows the actual progress for a panel of %i', size => {
  const panel = Array.from({ length: size }, (_, index) => ({
    id: 'judge-' + index, name: 'Panel Judge', seat: index + 1, viewer: index === 0,
  }))
  render(board({ ...data, panel, teams: [{ ...nova, submitted: size - 1 }] }))
  expect(screen.getByText(`${size - 1} of ${size} ballots in`)).toBeInTheDocument()
})
