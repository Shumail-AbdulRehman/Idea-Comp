import { describe, expect, it } from 'vitest'
import { rankResults, rankStandings } from './ranking'
import type { RankingTeam } from './ranking'

const judges = ['a', 'b', 'c']
function scored(id: string, order: number, values: [number, number, number]): RankingTeam {
  return { id, pitchOrder: order, ballots: judges.map((judgeId, index) => ({ judgeId, scores: [values[index]!], submitted: true })) }
}

describe('standings policy', () => {
  it('uses integer totals, presentation order for equal scores, and dense ranking', () => {
    const results = rankStandings([
      scored('late-first', 3, [5, 4, 5]),
      scored('fourth', 1, [3, 3, 3]),
      scored('third', 4, [4, 4, 3]),
      scored('third-tied', 6, [5, 3, 3]),
      scored('first', 2, [5, 5, 4]),
      scored('second', 5, [4, 4, 5]),
    ], judges, 'a', 1)
    expect(results.map(team => [team.teamId, team.rank, team.total, team.maximum])).toEqual([
      ['first', 1, 14, 15], ['late-first', 1, 14, 15], ['second', 2, 13, 15], ['third', 3, 11, 15], ['third-tied', 3, 11, 15], ['fourth', 4, 9, 15],
    ])
    expect(results[0]?.percentage).toBeCloseTo(93.33333)
  })

  it('omits combined data and hides peer scores before the viewer submits', () => {
    const team = scored('alpha', 1, [5, 4, 5])
    const ballots = team.ballots.map(ballot => ({ ...ballot, submitted: ballot.judgeId !== 'a' }))
    expect(rankStandings([{ ...team, ballots }], judges, 'a', 1)[0]).toMatchObject({
      rank: null, total: null, submitted: 2,
      scores: [
        { judgeId: 'a', score: { state: 'PENDING' } },
        { judgeId: 'b', score: { state: 'HIDDEN' } },
        { judgeId: 'c', score: { state: 'HIDDEN' } },
      ],
    })
  })

  it('shows a visible score after submission and makes unlock remove a rank', () => {
    const team = scored('alpha', 1, [5, 4, 5])
    expect(rankStandings([team], judges, 'a', 1)[0]?.rank).toBe(1)
    const ballots = team.ballots.map(ballot => ({ ...ballot, submitted: ballot.judgeId !== 'c' }))
    expect(rankStandings([{ ...team, ballots }], judges, 'a', 1)[0]).toMatchObject({
      rank: null, total: null,
      scores: [{ score: { state: 'VISIBLE', points: 5 } }, { score: { state: 'VISIBLE', points: 4 } }, { score: { state: 'PENDING' } }],
    })
  })

  it('rejects unassigned viewers and invalid submitted score data', () => {
    expect(() => rankStandings([], judges, 'unknown', 1)).toThrow(/assigned judge/)
    expect(() => rankStandings([scored('alpha', 1, [5, 6, 5])], judges, 'a', 1)).toThrow(/rubric/)
  })
})

describe('per-criterion scoring', () => {
  const team: RankingTeam = {
    id: 'mixed-rubric',
    pitchOrder: 1,
    ballots: judges.map(judgeId => ({ judgeId, submitted: true, scores: [...Array<number>(9).fill(4), 10] })),
  }

  it('uses the supplied maximum for standings and keeps judge scores visible', () => {
    const [standing] = rankStandings([team], judges, 'a', 10, 55)
    expect(standing).toMatchObject({
      rank: 1, total: 138, maximum: 165,
      scores: judges.map(judgeId => ({ judgeId, score: { state: 'VISIBLE', points: 46 } })),
    })
    expect(standing?.percentage).toBeCloseTo(138 / 165 * 100)
  })

  it('uses the supplied maximum and individual totals for final results', () => {
    const results = rankResults([team], judges, 10, 55)
    expect(results).toMatchObject({
      maximumPerJudge: 55, maximum: 165,
      teams: [{ teamId: team.id, rank: 1, total: 138, judgeTotals: judges.map(judgeId => ({ judgeId, total: 46 })) }],
    })
    expect(results.teams[0]?.percentage).toBeCloseTo(138 / 165 * 100)
  })

  it('rejects ballot totals that exceed the supplied maximum', () => {
    expect(() => rankResults([team], judges, 10, 45)).toThrow(/scoring rubric/)
  })
})

describe('results for variable panels', () => {
  it.each([1, 7])('uses the full %i-judge panel for placement and averages', (size) => {
    const panel = Array.from({ length: size }, (_, index) => String(index))
    const complete = {
      id: 'complete', pitchOrder: 2,
      ballots: panel.map(judgeId => ({ judgeId, submitted: true, scores: [4] })),
    }
    const incomplete = { ...complete, id: 'incomplete', pitchOrder: 1, ballots: complete.ballots.slice(1) }
    expect(rankResults([incomplete, complete], panel, 1)).toMatchObject({
      maximum: size * 5,
      teams: [{ teamId: complete.id, rank: 1, total: size * 4, average: 4 }],
    })
  })

  it('rounds display averages to one decimal', () => {
    const team = {
      id: 'team', pitchOrder: 1,
      ballots: judges.map((judgeId, index) => ({
        judgeId, submitted: true, scores: [...Array<number>(9).fill(3), index === 2 ? 6 : 7],
      })),
    }
    expect(rankResults([team], judges, 10, 52).teams[0]).toMatchObject({ total: 101, average: 33.7 })
  })
})
