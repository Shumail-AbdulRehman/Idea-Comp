// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { clearAllUnsentScores, clearUnsentScores, readUnsentScores, saveUnsentScores } from './unsent-scores'

const scope = { competitionId: 'event', judgeId: 'judge', teamId: 'team' }
const otherTeam = { ...scope, teamId: 'other-team' }
const otherCompetition = { ...scope, competitionId: 'other-event' }
const otherJudge = { ...scope, judgeId: 'judge:guest' }
const criterionIds = ['market', 'delivery']
const picks = { market: 4 }
const savedAt = '2026-12-02T10:56:00.000Z'

beforeEach(() => {
  window.localStorage.clear()
  vi.useFakeTimers()
  vi.setSystemTime(new Date(savedAt))
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

it('round-trips partial picks and the save time per competition, judge and team', () => {
  expect(readUnsentScores(scope, criterionIds)).toBeNull()
  saveUnsentScores(scope, picks)
  saveUnsentScores(otherTeam, { delivery: 1 })
  saveUnsentScores(otherCompetition, { market: 5 })
  saveUnsentScores(otherJudge, { market: 2 })

  expect(readUnsentScores(scope, criterionIds)).toEqual({ picks, savedAt })
  expect(readUnsentScores(otherTeam, criterionIds)?.picks).toEqual({ delivery: 1 })
  expect(readUnsentScores(otherCompetition, criterionIds)?.picks).toEqual({ market: 5 })
  expect(readUnsentScores(otherJudge, criterionIds)?.picks).toEqual({ market: 2 })
})

it('round-trips picks from criteria with different maximums', () => {
  const mixedPicks = { market: 4, delivery: 10 }
  const maximums = new Map([['market', 5], ['delivery', 10]])
  saveUnsentScores(scope, mixedPicks)

  expect(readUnsentScores(scope, criterionIds, maximums)).toEqual({ picks: mixedPicks, savedAt })
})

it('drops a pick above its criterion maximum and retains other picks and the timestamp', () => {
  const maximums = new Map([['market', 3], ['delivery', 10]])
  saveUnsentScores(scope, { market: 4, delivery: 10 })

  expect(readUnsentScores(scope, criterionIds, maximums)).toEqual({ picks: { delivery: 10 }, savedAt })
})

it.each([
  ['unparseable JSON', '{'],
  ['a missing save time', JSON.stringify({ picks })],
  ['a score out of range', JSON.stringify({ picks: { market: 6 }, savedAt })],
  ['a non-integer score', JSON.stringify({ picks: { market: 1.5 }, savedAt })],
  ['an invalid property name', JSON.stringify({ picks: { ['__proto__']: 4, market: 5 }, savedAt })],
])('drops corrupt records with %s', (_, stored) => {
  saveUnsentScores(scope, picks)
  const key = window.localStorage.key(0)!
  window.localStorage.setItem(key, stored)

  expect(readUnsentScores(scope, criterionIds)).toBeNull()
  expect(window.localStorage.getItem(key)).toBeNull()
})

it('drops the entire record when a selected criterion is no longer in the rubric', () => {
  saveUnsentScores(scope, { market: 4, delivery: 2 })

  expect(readUnsentScores(scope, ['market'])).toBeNull()
  expect(window.localStorage).toHaveLength(0)
})

it('clears only the specified competition, judge and team', () => {
  saveUnsentScores(scope, picks)
  saveUnsentScores(otherTeam, picks)
  saveUnsentScores(otherCompetition, picks)
  saveUnsentScores(otherJudge, picks)

  clearUnsentScores(scope)

  expect(readUnsentScores(scope, criterionIds)).toBeNull()
  expect(readUnsentScores(otherTeam, criterionIds)?.picks).toEqual(picks)
  expect(readUnsentScores(otherCompetition, criterionIds)?.picks).toEqual(picks)
  expect(readUnsentScores(otherJudge, criterionIds)?.picks).toEqual(picks)
})

it('clears every score record for one judge only', () => {
  saveUnsentScores(scope, picks)
  saveUnsentScores(otherJudge, picks)
  saveUnsentScores(otherTeam, picks)
  saveUnsentScores(otherCompetition, picks)
  window.localStorage.setItem('another-feature', 'keep')

  clearAllUnsentScores(scope.judgeId)

  expect(readUnsentScores(scope, criterionIds)).toBeNull()
  expect(readUnsentScores(otherTeam, criterionIds)).toBeNull()
  expect(readUnsentScores(otherCompetition, criterionIds)).toBeNull()
  expect(readUnsentScores(otherJudge, criterionIds)?.picks).toEqual(picks)
  expect(window.localStorage.getItem('another-feature')).toBe('keep')
})

it('remains silent when accessing storage is denied', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('Storage blocked', 'SecurityError')
  })

  expect(readUnsentScores(scope, criterionIds)).toBeNull()
  expect(() => saveUnsentScores(scope, picks)).not.toThrow()
  expect(() => clearUnsentScores(scope)).not.toThrow()
  expect(() => clearAllUnsentScores(scope.judgeId)).not.toThrow()
})

it('remains silent when storage operations throw', () => {
  saveUnsentScores(scope, picks)
  const storageError = () => { throw new DOMException('Storage unavailable', 'QuotaExceededError') }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(storageError)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(storageError)
  const removeItem = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(storageError)

  expect(readUnsentScores(scope, criterionIds)).toBeNull()
  expect(() => saveUnsentScores(scope, picks)).not.toThrow()
  expect(() => clearUnsentScores(scope)).not.toThrow()
  expect(() => clearAllUnsentScores(scope.judgeId)).not.toThrow()
  expect(removeItem).toHaveBeenCalledTimes(2)
})
