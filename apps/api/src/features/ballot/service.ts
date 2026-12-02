import { HttpError } from '../../app/host.js'
import type { BallotWrite } from '@pitchrank/contracts/ballot'

export function validateBallotWrite(command: BallotWrite, criterionIds: readonly string[], alreadySubmitted: boolean) {
  if (alreadySubmitted) throw new HttpError(409, 'BALLOT_LOCKED', 'This evaluation has been submitted and is final.')
  const seen = new Set<string>()
  for (const score of command.scores) {
    if (!criterionIds.includes(score.criterionId) || seen.has(score.criterionId) || score.points < 1 || score.points > 5 || !Number.isInteger(score.points)) {
      throw new HttpError(400, 'INVALID_SCORE', 'Each score must match a unique active criterion and be between 1 and 5.')
    }
    seen.add(score.criterionId)
  }
  if (!criterionIds.length || seen.size !== criterionIds.length) {
    throw new HttpError(400, 'INCOMPLETE_BALLOT', 'Score every criterion before submitting.')
  }
}

export function assertJudgingOpen(status: string) {
  if (status !== 'JUDGING') throw new HttpError(409, 'JUDGING_NOT_OPEN', 'Judging must be open to submit an evaluation.')
}
