import { describe, expect, it } from 'vitest'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { nextCompetitionState, selectPresenter } from './service'

const view: Presentation = {
  competitionId: 'event', name: 'Event', status: 'JUDGING', currentTeamId: 'second', required: 6, submitted: 5,
  judges: Array.from({ length: 3 }, (_, index) => ({ name: 'Judge', id: String(index + 1), seat: index + 1 })),
  teams: ['first', 'second'].map((id, index) => ({ id, name: id, project: id, pitchOrder: index + 1, ballots: [] })),
}

describe('judging lifecycle', () => {
  it('requires all assigned ballots per team before close, then allows reopening', () => {
    expect(() => nextCompetitionState(view, 'close', 6)).toThrow(/Every assigned judge/)
    expect(nextCompetitionState({ ...view, submitted: 6 }, 'close', 6)).toBe('COMPLETED')
    expect(nextCompetitionState({ ...view, status: 'COMPLETED' }, 'reopen', 6)).toBe('JUDGING')
  })

  it('keeps judging open if the eligible ballot grid is empty', () => {
    expect(() => nextCompetitionState({ ...view, judges: [], required: 0, submitted: 0 }, 'close', 6))
      .toThrow(/Every assigned judge/)
  })

  it('starts only from setup with a complete panel and active rubric', () => {
    expect(() => nextCompetitionState({ ...view, status: 'SETUP' }, 'start', 0)).toThrow(expect.objectContaining({
      code: 'SETUP_INCOMPLETE',
      message: 'Add at least one judge, one active team and one criterion.',
    }))
    expect(() => nextCompetitionState(view, 'start', 6)).toThrow(/unavailable/)
    expect(nextCompetitionState({ ...view, status: 'SETUP', judges: view.judges.slice(0, 1) }, 'start', 6)).toBe('JUDGING')
    expect(() => nextCompetitionState({ ...view, status: 'SETUP', judges: [] }, 'start', 6)).toThrow(/Add at least one judge/)
  })

  it('waits for every active team ballot after a judge joins', () => {
    const complete = { ...view, submitted: 6 }
    expect(nextCompetitionState(complete, 'close', 6)).toBe('COMPLETED')
    const expanded = {
      ...complete,
      judges: [...view.judges, { id: 'new-judge', name: 'New judge', seat: 4 }],
      required: 8,
    }
    expect(() => nextCompetitionState(expanded, 'close', 6)).toThrow(/Every assigned judge/)
    expect(nextCompetitionState({ ...expanded, submitted: 8 }, 'close', 6)).toBe('COMPLETED')
  })

  it('advances or clears the presenter without wrapping or selecting outside the roster', () => {
    expect(selectPresenter(view, { action: 'next' })).toBe('second')
    expect(selectPresenter(view, { action: 'previous' })).toBe('first')
    expect(selectPresenter(view, { action: 'select', teamId: null })).toBeNull()
    expect(() => selectPresenter(view, { action: 'select', teamId: 'other' })).toThrow(/active team/)
    expect(() => selectPresenter({ ...view, status: 'COMPLETED' }, { action: 'previous' })).toThrow(/Open judging/)
  })
})
