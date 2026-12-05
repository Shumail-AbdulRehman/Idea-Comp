import { describe, expect, it } from 'vitest'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { nextCompetitionState, selectPresenter } from './service'

const view: Presentation = {
  competitionId: 'event', name: 'Event', status: 'JUDGING', currentTeamId: 'second', required: 6, submitted: 5,
  judges: [1, 2, 3].map(seat => ({ name: 'Judge', id: String(seat), seat })),
  teams: ['first', 'second'].map((id, index) => ({ id, name: id, project: id, pitchOrder: index + 1, ballots: [] })),
}

describe('judging lifecycle', () => {
  it('requires all three ballots per team before close, then allows reopening', () => {
    expect(() => nextCompetitionState(view, 'close', 6)).toThrow(/Every team/)
    expect(nextCompetitionState({ ...view, submitted: 6 }, 'close', 6)).toBe('COMPLETED')
    expect(nextCompetitionState({ ...view, status: 'COMPLETED' }, 'reopen', 6)).toBe('JUDGING')
  })

  it('starts only from setup with a complete panel and active rubric', () => {
    expect(() => nextCompetitionState({ ...view, status: 'SETUP' }, 'start', 0)).toThrow(expect.objectContaining({
      code: 'SETUP_INCOMPLETE',
      message: 'Add three judges, at least one active team and at least one criterion.',
    }))
    expect(() => nextCompetitionState(view, 'start', 6)).toThrow(/unavailable/)
    expect(nextCompetitionState({ ...view, status: 'SETUP' }, 'start', 6)).toBe('JUDGING')
  })

  it('advances or clears the presenter without wrapping or selecting outside the roster', () => {
    expect(selectPresenter(view, { action: 'next' })).toBe('second')
    expect(selectPresenter(view, { action: 'previous' })).toBe('first')
    expect(selectPresenter(view, { action: 'select', teamId: null })).toBeNull()
    expect(() => selectPresenter(view, { action: 'select', teamId: 'other' })).toThrow(/active team/)
    expect(() => selectPresenter({ ...view, status: 'COMPLETED' }, { action: 'previous' })).toThrow(/Open judging/)
  })
})
