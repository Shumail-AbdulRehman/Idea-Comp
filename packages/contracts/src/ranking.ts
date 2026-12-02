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
  if (!judgeIds.includes(viewerId) || judgeIds.length !== new Set(judgeIds).size || !Number.isInteger(criterionCount) || criterionCount < 1) {
    throw new Error('A valid assigned judge and rubric are required')
  }
  const maximum = judgeIds.length * criterionCount * 5
  const qualified: { team: RankingTeam; total: number | null; submitted: number; scores: Standing['scores'] }[] = teams.map(team => {
    const ready = new Map<string, number>()
    for (const ballot of team.ballots) {
      if (!ballot.submitted || !judgeIds.includes(ballot.judgeId)) continue
      if (ballot.scores.length !== criterionCount || ballot.scores.some(score => !Number.isInteger(score) || score < 1 || score > 5)) {
        throw new Error('Submitted ballot does not match the scoring rubric')
      }
      if (ready.has(ballot.judgeId)) throw new Error('Duplicate submitted ballot')
      ready.set(ballot.judgeId, ballot.scores.reduce((sum, score) => sum + score, 0))
    }
    const scores = judgeIds.map((judgeId): Standing['scores'][number] => {
      const points = ready.get(judgeId)
      if (points === undefined) return { judgeId, score: { state: 'PENDING' } }
      if (!ready.has(viewerId)) return { judgeId, score: { state: 'HIDDEN' } }
      return { judgeId, score: { state: 'VISIBLE', points } }
    })
    const total = ready.size === judgeIds.length ? [...ready.values()].reduce((sum, value) => sum + value, 0) : null
    return { team, total, submitted: ready.size, scores }
  })

  qualified.sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || a.team.pitchOrder - b.team.pitchOrder)
  let rank = 0
  let previous: number | null = null
  return qualified.map(entry => {
    if (entry.total !== null && previous !== entry.total) rank++
    previous = entry.total
    return {
      teamId: entry.team.id,
      rank: entry.total === null ? null : rank,
      total: entry.total,
      maximum,
      percentage: entry.total === null ? null : entry.total / maximum * 100,
      submitted: entry.submitted,
      scores: entry.scores,
    }
  })
}
