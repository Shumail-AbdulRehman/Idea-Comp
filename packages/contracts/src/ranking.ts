export interface RankingBallot {
  judgeId: string
  submitted: boolean
  scores: readonly number[]
}

export interface RankingTeam {
  id: string
  pitchOrder: number
  ballots: readonly RankingBallot[]
}

type VisibleScore =
  | { state: 'VISIBLE'; points: number }
  | { state: 'HIDDEN' | 'PENDING' }

export interface Standing {
  teamId: string
  rank: number | null
  total: number | null
  maximum: number
  percentage: number | null
  submitted: number
  scores: { judgeId: string; score: VisibleScore }[]
}

export function rankStandings(
  teams: readonly RankingTeam[],
  judgeIds: readonly string[],
  viewerId: string,
  criterionCount: number,
): Standing[] {
  if (!judgeIds.includes(viewerId) || !validRubric(judgeIds, criterionCount)) {
    throw new Error('A valid assigned judge and rubric are required')
  }
  const { maximum, rows } = rankTeams(teams, judgeIds, criterionCount)
  return rows.map(({ team, ready, placing }) => ({
    teamId: team.id,
    rank: placing?.rank ?? null,
    total: placing?.total ?? null,
    maximum,
    percentage: placing?.percentage ?? null,
    submitted: ready.size,
    scores: judgeIds.map((judgeId): Standing['scores'][number] => {
      const points = ready.get(judgeId)
      if (points === undefined) return { judgeId, score: { state: 'PENDING' } }
      if (!ready.has(viewerId)) return { judgeId, score: { state: 'HIDDEN' } }
      return { judgeId, score: { state: 'VISIBLE', points } }
    }),
  }))
}

export function rankResults(teams: readonly RankingTeam[], judgeIds: readonly string[], criterionCount: number) {
  if (!validRubric(judgeIds, criterionCount)) throw new Error('A valid judging panel and rubric are required')

  const { maximumPerJudge, maximum, rows } = rankTeams(teams, judgeIds, criterionCount)
  return {
    maximumPerJudge,
    maximum,
    teams: rows.flatMap(({ team, ready, placing }, index) => {
      if (!placing) return []
      const tied = rows[index - 1]?.placing?.rank === placing.rank || rows[index + 1]?.placing?.rank === placing.rank
      return [{
        teamId: team.id,
        ...placing,
        tied,
        judgeTotals: judgeIds.map(judgeId => ({ judgeId, total: ready.get(judgeId)! })),
      }]
    }),
  }
}

function validRubric(judgeIds: readonly string[], criterionCount: number) {
  return judgeIds.length > 0 && judgeIds.length === new Set(judgeIds).size && Number.isInteger(criterionCount) && criterionCount > 0
}

function rankTeams(teams: readonly RankingTeam[], judgeIds: readonly string[], criterionCount: number) {
  const maximumPerJudge = criterionCount * 5
  const maximum = judgeIds.length * maximumPerJudge
  const qualified = teams.map(team => {
    const ready = new Map<string, number>()
    for (const ballot of team.ballots) {
      if (!ballot.submitted || !judgeIds.includes(ballot.judgeId)) continue
      if (ballot.scores.length !== criterionCount || ballot.scores.some(score => !Number.isInteger(score) || score < 1 || score > 5)) {
        throw new Error('Submitted ballot does not match the scoring rubric')
      }
      if (ready.has(ballot.judgeId)) throw new Error('Duplicate submitted ballot')
      ready.set(ballot.judgeId, ballot.scores.reduce((sum, score) => sum + score, 0))
    }
    const total = ready.size === judgeIds.length ? [...ready.values()].reduce((sum, value) => sum + value, 0) : null
    return { team, total, ready }
  })

  qualified.sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || a.team.pitchOrder - b.team.pitchOrder)
  let rank = 0
  let previous: number | null = null
  const rows = qualified.map(({ team, total, ready }) => {
    if (total === null) return { team, ready, placing: null }
    if (previous !== total) rank++
    previous = total
    return { team, ready, placing: { rank, total, percentage: total / maximum * 100 } }
  })
  return { maximumPerJudge, maximum, rows }
}
