import { ballotWrite } from '@pitchrank/contracts/ballot'
import { z } from 'zod'

type ScoreScope = {
  competitionId: string
  judgeId: string
  teamId: string
}

// Check the original input because Zod drops this property when parsing records.
const picksSchema = z.unknown()
  .refine(value => !value || typeof value !== 'object' || !Object.hasOwn(value, '__proto__'))
  .pipe(z.record(z.string().min(1), ballotWrite.shape.scores.element.shape.points))
const storedScoresSchema = z.strictObject({
  picks: picksSchema,
  savedAt: z.iso.datetime(),
})

function judgePrefix(judgeId: string) {
  return `pitchrank:unsent-scores:${encodeURIComponent(judgeId)}:`
}

function scoreKey({ competitionId, judgeId, teamId }: ScoreScope) {
  return `${judgePrefix(judgeId)}${encodeURIComponent(competitionId)}:${encodeURIComponent(teamId)}`
}

function parseStoredScores(value: string) {
  try {
    return storedScoresSchema.safeParse(JSON.parse(value)).data
  } catch {
    return undefined
  }
}

export function readUnsentScores(
  scope: ScoreScope,
  criterionIds: readonly string[],
  maxPointsByCriterion?: ReadonlyMap<string, number>,
) {
  try {
    const storage = window.localStorage
    const key = scoreKey(scope)
    const value = storage.getItem(key)
    if (value === null) return null

    const record = parseStoredScores(value)
    if (record) {
      const picks = Object.entries(record.picks)
      if (picks.every(([id]) => criterionIds.includes(id))) {
        const validPicks = picks.filter(([id, points]) => points <= (maxPointsByCriterion?.get(id) ?? 5))
        if (validPicks.length === picks.length) return record
        if (maxPointsByCriterion) return { ...record, picks: Object.fromEntries(validPicks) }
      }
    }

    storage.removeItem(key)
  } catch {
    // Accessing storage can fail even when the browser exposes it.
  }
  return null
}

export function saveUnsentScores(scope: ScoreScope, picks: Record<string, number>) {
  try {
    const result = picksSchema.safeParse(picks)
    if (result.success) {
      const record = { picks: result.data, savedAt: new Date().toISOString() }
      window.localStorage.setItem(scoreKey(scope), JSON.stringify(record))
    }
  } catch {
    // Storage is optional, including when its quota has been reached.
  }
}

export function clearUnsentScores(scope: ScoreScope) {
  try {
    window.localStorage.removeItem(scoreKey(scope))
  } catch {
    // Accessing storage can fail even when the browser exposes it.
  }
}

export function clearAllUnsentScores(judgeId: string) {
  try {
    const storage = window.localStorage
    const prefix = judgePrefix(judgeId)
    for (let index = storage.length - 1; index >= 0; index -= 1) {
      const key = storage.key(index)
      if (key?.startsWith(prefix)) storage.removeItem(key)
    }
  } catch {
    // Accessing storage can fail even when the browser exposes it.
  }
}
