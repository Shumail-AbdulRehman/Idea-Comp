import { describe, expect, it } from 'vitest'
import { ballotSchema, ballotWrite, type BallotData } from './ballot'

const criterion = { id: '00000000-0000-4000-8000-000000000001', name: 'Feasibility', description: null }
const response: BallotData = {
  competitionId: '00000000-0000-4000-8000-000000000002',
  eventName: 'Pitch Competition',
  eventStatus: 'JUDGING',
  team: {
    id: '00000000-0000-4000-8000-000000000003',
    name: 'Kiln',
    project: 'Heat recovery',
    pitchOrder: 1,
    description: null,
    teamLead: null,
    organization: null,
    members: [],
  },
  criteria: [criterion],
  nextTeamId: null,
  ballot: { status: 'NOT_STARTED', scores: [], remarks: '', submittedAt: null },
}

describe('ballot scoring contract', () => {
  it.each([0, 1.5, 11])('rejects %s points', points => {
    expect(ballotWrite.safeParse({ scores: [{ criterionId: criterion.id, points }], remarks: '' }).success).toBe(false)
  })

  it.each([1, 10])('accepts %s points', points => {
    expect(ballotWrite.parse({ scores: [{ criterionId: criterion.id, points }], remarks: '' }).scores[0]?.points).toBe(points)
  })

  it('defaults the highest score to five for a legacy ballot', () => {
    expect(ballotSchema.parse(response).criteria).toEqual([{ ...criterion, maxPoints: 5 }])
  })

  it('returns a submitted score above five with its criterion maximum', () => {
    const ballot = {
      status: 'SUBMITTED', scores: [{ criterionId: criterion.id, points: 10 }], remarks: '', submittedAt: '2026-12-04T00:00:00Z',
    }
    const parsed = ballotSchema.parse({ ...response, criteria: [{ ...criterion, maxPoints: 10 }], ballot })
    expect(parsed.criteria[0]?.maxPoints).toBe(10)
    expect(parsed.ballot.scores).toEqual(ballot.scores)
  })
})
