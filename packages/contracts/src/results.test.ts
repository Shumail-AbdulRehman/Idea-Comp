import { describe, expect, it } from 'vitest'
import { rankResults, type RankingTeam } from './ranking'
import { resultsSchema } from './results'

const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const panel = ['Mira', 'Jonah', 'Anika'].map((name, index) => ({ id: id(index + 1), name, seat: index + 1 }))
const judgeIds = panel.map(judge => judge.id)

function team(number: number, [first, second, third]: [number, number, number]): RankingTeam {
  const scores = [first, second, third]
  return {
    id: id(number),
    pitchOrder: number,
    ballots: judgeIds.map((judgeId, index) => ({
      judgeId,
      submitted: true,
      scores: Array<number>(10).fill(scores[index]!),
    })),
  }
}

describe('final results contract', () => {
  it('projects dense ranks, pitch-order ties and totals that match each judge breakdown', () => {
    const ranked = rankResults([
      team(5, [4, 4, 4]),
      team(4, [5, 5, 4]),
      team(3, [5, 4, 5]),
    ], judgeIds, 10)
    const results = resultsSchema.parse({
      competitionId: id(0), name: 'Demo Finals', status: 'COMPLETED', panel,
      maximumPerJudge: ranked.maximumPerJudge, maximum: ranked.maximum,
      teams: ranked.teams.map(({ teamId, ...score }) => ({
        ...score, id: teamId, name: 'Team ' + teamId.slice(-1), project: 'Project', pitchOrder: Number(teamId.slice(-1)),
      })),
    })

    expect(results).toMatchObject({ maximumPerJudge: 50, maximum: 150 })
    expect(results.teams.map(({ pitchOrder, rank, tied, total }) => [pitchOrder, rank, tied, total])).toEqual([
      [3, 1, true, 140],
      [4, 1, true, 140],
      [5, 2, false, 120],
    ])
    for (const row of results.teams) {
      expect(row.judgeTotals.map(score => score.judgeId)).toEqual(judgeIds)
      expect(row.judgeTotals.reduce((sum, score) => sum + score.total, 0)).toBe(row.total)
      expect(row.average).toBe(Number((row.total / panel.length).toFixed(1)))
      expect(row.percentage).toBeCloseTo(row.total / 150 * 100)
    }
  })

  it('accepts 20 judges and rejects a panel of 21', () => {
    const judges = Array.from({ length: 20 }, (_, index) => ({ id: id(index + 1), name: 'Judge', seat: index + 1 }))
    const result = { competitionId: id(0), name: 'Finals', status: 'COMPLETED', panel: judges, maximumPerJudge: 5, maximum: 100, teams: [] }
    expect(resultsSchema.safeParse(result).success).toBe(true)
    expect(resultsSchema.safeParse({ ...result, panel: [...judges, { id: id(21), name: 'Judge', seat: 1 }] }).success).toBe(false)
  })

  it('ranks only teams with all assigned submissions', () => {
    const incomplete = team(4, [5, 5, 5])
    incomplete.ballots = incomplete.ballots.map(ballot => ({
      ...ballot, submitted: ballot.judgeId !== panel[2]!.id,
    }))
    expect(rankResults([incomplete, team(5, [3, 3, 3])], judgeIds, 10).teams).toMatchObject([
      { teamId: id(5), rank: 1, tied: false, total: 90 },
    ])
  })
})

describe('results while judging contract', () => {
  const base = { competitionId: id(0), name: 'Demo Finals', panel, maximumPerJudge: 50, maximum: 150, teams: [] }
  const waiting = [{ id: id(4), name: 'Basin', project: 'Water audit', pitchOrder: 1, submitted: 2 }]

  it('accepts standings in progress and lists the teams awaiting ballots', () => {
    const result = { ...base, status: 'JUDGING', final: false, waiting }
    expect(resultsSchema.parse(result)).toEqual(result)
    expect(resultsSchema.safeParse({ ...result, final: true }).success).toBe(false)
  })

  it('rejects a completed result with a waiting list or an inconsistent final flag', () => {
    const result = { ...base, status: 'COMPLETED', final: true, waiting: [] }
    expect(resultsSchema.parse(result)).toEqual(result)
    expect(resultsSchema.safeParse({ ...result, waiting }).success).toBe(false)
    expect(resultsSchema.safeParse({ ...result, final: false }).success).toBe(false)
  })
})
