// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import type { Standings } from '@pitchrank/contracts/standings'
import { Leaderboard } from './leaderboard'

afterEach(cleanup)
const panel = [{ id: 'j', name: 'Judge', seat: 1, viewer: true }, { id: 'k', name: 'Other', seat: 2, viewer: false }]
const data: Standings = {
  competitionId: 'event', name: 'RIXON 26', status: 'JUDGING', panel, maximum: 150, expectedBallots: 9, submittedBallots: 7,
  teams: [
    { id: 'a', name: 'Team Alpha', project: 'Farm planning', pitchOrder: 1, rank: 1, total: 142, percentage: 94.67, submitted: 3, scores: [] },
    { id: 'n', name: 'Team Nexus', project: 'Healthcare', pitchOrder: 2, rank: 1, total: 142, percentage: 94.67, submitted: 3, scores: [] },
    { id: 'z', name: 'Team Nova', project: 'Transit', pitchOrder: 3, rank: null, total: null, percentage: null, submitted: 1,
      scores: [{ judgeId: 'k', score: { state: 'HIDDEN' } }] },
  ],
}
it('groups ties and filters awaiting teams without revealing peer marks', () => {
  render(<Leaderboard standings={data} />)
  expect(screen.getByRole('heading', { name: 'Team Alpha, Team Nexus' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Awaiting 1' }))
  expect(screen.queryByRole('table', { name: 'Ranked teams' })).toBeNull()
  const awaiting = within(screen.getByRole('table', { name: 'Awaiting submissions' }))
  expect(awaiting.getAllByText('Hidden', { exact: true }).length).toBeGreaterThan(0)
  expect(awaiting.queryByText('142', { exact: true })).toBeNull()
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'missing' } })
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }))
  expect(screen.getByRole('table', { name: 'Ranked teams' })).toBeDefined()
})
