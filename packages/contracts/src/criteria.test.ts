import { describe, expect, it } from 'vitest'
import {
  addCriterionInput,
  criteriaEditMode,
  criteriaViewSchema,
  criterionMaxPointsSchema,
  editCriterionInput,
  MAX_CRITERION_MAX_POINTS,
  MIN_CRITERION_MAX_POINTS,
  reorderCriteriaInput,
} from '@pitchrank/contracts/criteria'

const firstId = '51e0575d-9dd9-4c9b-abb6-ffce74e070eb'
const secondId = '02ba0320-706e-4cb7-8dca-3db9c1eeb27f'

describe('criterion inputs', () => {
  it('validates the whole number range using the exported bounds', () => {
    expect(criterionMaxPointsSchema.parse(MIN_CRITERION_MAX_POINTS)).toBe(2)
    expect(criterionMaxPointsSchema.parse(MAX_CRITERION_MAX_POINTS)).toBe(10)
    expect(criterionMaxPointsSchema.safeParse(1).success).toBe(false)
    expect(criterionMaxPointsSchema.safeParse(11).success).toBe(false)
    expect(criterionMaxPointsSchema.safeParse(3.5).success).toBe(false)
  })

  it('trims criterion wording and enforces its length limits', () => {
    const input = { name: ' Market fit ', description: '  Evidence of demand.  ', maxPoints: 5 }
    expect(addCriterionInput.parse(input)).toEqual({ name: 'Market fit', description: 'Evidence of demand.', maxPoints: 5 })
    expect(addCriterionInput.safeParse({ ...input, name: ' ' }).success).toBe(false)
    expect(addCriterionInput.safeParse({ ...input, name: 'a'.repeat(161) }).success).toBe(false)
    expect(addCriterionInput.safeParse({ ...input, description: 'a'.repeat(401) }).success).toBe(false)
  })

  it('requires an edit to set at least one supported field', () => {
    expect(editCriterionInput.safeParse({}).success).toBe(false)
    expect(editCriterionInput.safeParse({ name: undefined }).success).toBe(false)
    expect(editCriterionInput.safeParse({ displayOrder: 2 }).success).toBe(false)
    expect(editCriterionInput.parse({ description: null })).toEqual({ description: null })
    expect(editCriterionInput.parse({ maxPoints: 2 })).toEqual({ maxPoints: 2 })
  })

  it('accepts an ordered list of unique criterion ids and rejects duplicates', () => {
    expect(reorderCriteriaInput.parse({ criterionIds: [secondId.toUpperCase(), firstId] })).toEqual({ criterionIds: [secondId, firstId] })
    expect(reorderCriteriaInput.safeParse({ criterionIds: [firstId, firstId] }).success).toBe(false)
    expect(reorderCriteriaInput.safeParse({ criterionIds: [firstId, firstId.toUpperCase()] }).success).toBe(false)
  })
})

describe('criteria view contract', () => {
  const view = {
    eventId: 'a570fca1-896f-45e9-930c-b57351b38801',
    status: 'SETUP',
    criteria: [
      { id: firstId, name: 'Market fit', description: null, displayOrder: 1, maxPoints: 5 },
      { id: secondId, name: 'Execution', description: null, displayOrder: 3, maxPoints: 10 },
    ],
    maximumPerJudge: 15,
    editable: 'full',
  }

  it('maps competition status to editability', () => {
    expect(criteriaEditMode('SETUP')).toBe('full')
    expect(criteriaEditMode('JUDGING')).toBe('wording')
    expect(criteriaEditMode('COMPLETED')).toBe('none')
  })

  it('accepts gaps in display order and allows an empty rubric with a zero maximum', () => {
    expect(criteriaViewSchema.parse(view)).toEqual(view)
    const empty = { ...view, criteria: [], maximumPerJudge: 0 }
    expect(criteriaViewSchema.parse(empty)).toEqual(empty)
  })

  it('rejects criteria out of order, incorrect totals and editability that disagrees with status', () => {
    expect(criteriaViewSchema.safeParse({ ...view, criteria: [...view.criteria].reverse() }).success).toBe(false)
    expect(criteriaViewSchema.safeParse({ ...view, maximumPerJudge: 10 }).success).toBe(false)
    expect(criteriaViewSchema.safeParse({ ...view, status: 'JUDGING' }).success).toBe(false)
  })
})
