import { describe, expect, it } from 'vitest'
import { assertJudgingOpen, validateBallotWrite } from './service'

const command = { scores: [{ criterionId: 'a', points: 4 }], remarks: '' }

describe('final submissions', () => {
  it('accepts exactly one score per criterion and rejects incomplete, duplicate and invalid scores', () => {
    expect(() => validateBallotWrite(command, ['a'], false)).not.toThrow()
    expect(() => validateBallotWrite(command, ['a', 'b'], false)).toThrow(/every criterion/)
    expect(() => validateBallotWrite({ ...command, scores: [...command.scores, ...command.scores] }, ['a'], false)).toThrow(/unique/)
    expect(() => validateBallotWrite({ ...command, scores: [{ criterionId: 'a', points: 6 }] }, ['a'], false)).toThrow(/between 1 and 5/)
  })

  it('rejects repeat submission and submissions while judging is closed', () => {
    expect(() => validateBallotWrite(command, ['a'], true)).toThrow(/final/)
    expect(() => assertJudgingOpen('COMPLETED')).toThrow(/open/)
  })
})
