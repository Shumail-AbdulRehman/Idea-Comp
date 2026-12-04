import { z } from 'zod'
import { competitionStatusSchema, type CompetitionStatus } from '@pitchrank/contracts/dashboard'

export const MIN_CRITERION_MAX_POINTS = 2
export const MAX_CRITERION_MAX_POINTS = 10

export const criterionMaxPointsSchema = z.number().int().min(MIN_CRITERION_MAX_POINTS).max(MAX_CRITERION_MAX_POINTS)

export const criterionSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  displayOrder: z.number().int(),
  maxPoints: criterionMaxPointsSchema,
})

export const addCriterionInput = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(400).nullable().optional(),
  maxPoints: criterionMaxPointsSchema,
}).strict()

export const editCriterionInput = addCriterionInput.partial().refine(
  ({ name, description, maxPoints }) => name !== undefined || description !== undefined || maxPoints !== undefined,
  'Supply at least one field to edit.',
)

export const reorderCriteriaInput = z.object({
  criterionIds: z.array(z.uuid().toLowerCase()).refine(ids => new Set(ids).size === ids.length, 'Criterion IDs must be unique.'),
}).strict()

const editabilityByStatus = {
  SETUP: 'full',
  JUDGING: 'wording',
  COMPLETED: 'none',
} as const satisfies Record<CompetitionStatus, string>

export type CriteriaEditMode = typeof editabilityByStatus[CompetitionStatus]

export function criteriaEditMode(status: CompetitionStatus): CriteriaEditMode {
  return editabilityByStatus[status]
}

export const criteriaViewSchema = z.object({
  eventId: z.uuid(),
  status: competitionStatusSchema,
  criteria: z.array(criterionSchema).refine(criteria => criteria.every((criterion, index) => {
    const previous = criteria[index - 1]
    return previous === undefined || previous.displayOrder < criterion.displayOrder
  }), 'Criteria must be in display order.'),
  maximumPerJudge: z.number().int().nonnegative(),
  editable: z.enum(editabilityByStatus),
}).refine(view => view.editable === criteriaEditMode(view.status), {
  path: ['editable'], message: 'Edit mode must match the event status.',
}).refine(view => view.maximumPerJudge === view.criteria.reduce((sum, criterion) => sum + criterion.maxPoints, 0), {
  path: ['maximumPerJudge'], message: 'The maximum must equal the sum of the criteria’s highest scores.',
})

export type Criterion = z.infer<typeof criterionSchema>
export type CriteriaView = z.infer<typeof criteriaViewSchema>
export type AddCriterionInput = z.infer<typeof addCriterionInput>
export type EditCriterionInput = z.infer<typeof editCriterionInput>
export type ReorderCriteriaInput = z.infer<typeof reorderCriteriaInput>
