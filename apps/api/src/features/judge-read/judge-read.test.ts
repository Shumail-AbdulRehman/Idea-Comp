import { describe, expect, it } from 'vitest'
import { buildDashboard, buildTeamList } from './service'
import type { JudgeViewInput } from './service'

const team = (id: string, pitchOrder: number) => ({ id, name: id, project: id, pitchOrder })
const input: JudgeViewInput = {
  viewer: { name: 'Amira', role: 'JUDGE', seat: 1, panelSize: 3 },
  event: { id: 'event', name: 'Launchpad', status: 'JUDGING', currentTeamId: 'nova', criterionCount: 6 },
  teams: [team('atlas', 12), team('nova', 9), team('quantum', 10), team('vision', 8), team('innovators', 11)],
  ownedBallots: [
    { teamId: 'nova', status: 'DRAFT', submittedAt: null, scores: [5, 4, 4, 5] },
    { teamId: 'vision', status: 'SUBMITTED', submittedAt: new Date('2026-12-02T10:56:00Z'), scores: [5, 5, 4, 4, 4, 4] },
  ],
}

describe('judge-owned reads', () => {
  it('returns the current pitch and ordered queue with personal progress', () => {
    const result = buildDashboard(input)
    expect(result.progress).toEqual({ total: 5, submitted: 1, untouched: 4 })
    expect(result.presenter).toMatchObject({ name: 'nova', ballotStatus: 'NOT_STARTED' })
    expect(result.upcoming.map(entry => entry.id)).toEqual(['quantum', 'innovators', 'atlas'])
    expect(result.recent.map(entry => entry.score)).toEqual([26])
  })

  it('does not derive personal state from another judge or from inactive teams', () => {
    const result = buildDashboard({ ...input, ownedBallots: [], event: { ...input.event, currentTeamId: 'inactive' } })
    expect(result.presenter).toBeNull()
    expect(result.progress).toEqual({ total: 5, submitted: 0, untouched: 5 })
    expect(result.recent).toEqual([])
  })

  it('projects separate panel submission counts with the viewer’s own statuses', () => {
    const teamList = buildTeamList(input, new Map([['nova', 2]]))
    expect(teamList.teamSummaries[1]).toMatchObject({ id: 'nova', ballotStatus: 'NOT_STARTED', panelSubmitted: 2 })
    expect(teamList.teamSummaries[2]).toMatchObject({ id: 'quantum', ballotStatus: 'NOT_STARTED', panelSubmitted: 0 })
    expect(teamList.teamSummaries[1]).not.toHaveProperty('scores')
  })
})
