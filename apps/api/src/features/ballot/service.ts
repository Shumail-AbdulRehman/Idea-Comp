import { HttpError } from '../../app/host.js'
import type { BallotWrite } from '@pitchrank/contracts/ballot'

export function invalidScore() {
  return new HttpError(400, 'INVALID_SCORE', "Each score must be a whole number from 1 to the criterion's highest score.")
}

export function validateBallotWrite(command: BallotWrite, criteria: readonly { id: string; maxPoints: number }[], alreadySubmitted: boolean) {
  if (alreadySubmitted) throw new HttpError(409, 'BALLOT_LOCKED', 'This evaluation has been submitted and is final.')
  const maxima = new Map(criteria.map(criterion => [criterion.id, criterion.maxPoints]))
  const seen = new Set<string>()
  for (const score of command.scores) {
    const maximum = maxima.get(score.criterionId)
    if (maximum === undefined || seen.has(score.criterionId)) {
      throw new HttpError(400, 'INVALID_SCORE', 'Each score must match a unique active criterion.')
    }
    if (!Number.isInteger(score.points) || score.points < 1 || score.points > maximum) throw invalidScore()
    seen.add(score.criterionId)
  }
  if (!criteria.length || seen.size !== criteria.length) {
    throw new HttpError(400, 'INCOMPLETE_BALLOT', 'Score every criterion before submitting.')
  }
}

export function assertJudgingOpen(status: string) {
  if (status !== 'JUDGING') throw new HttpError(409, 'JUDGING_NOT_OPEN', 'Judging must be open to submit an evaluation.')
}
