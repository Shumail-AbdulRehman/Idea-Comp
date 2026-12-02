import { z } from 'zod'
import { competitionStatusSchema } from '@pitchrank/contracts/dashboard'

export const standingsSchema = z.object({
  competitionId: z.uuid(),
  name: z.string(),
  status: competitionStatusSchema,
  panel: z.array(z.object({ id: z.uuid(), name: z.string(), seat: z.number().int().positive(), viewer: z.boolean() })),
  maximum: z.number().int().nonnegative(),
  expectedBallots: z.number().int().nonnegative(),
  submittedBallots: z.number().int().nonnegative(),
  teams: z.array(z.object({
    id: z.uuid(), name: z.string(), project: z.string(), pitchOrder: z.number().int().positive(),
    rank: z.number().int().positive().nullable(), total: z.number().int().nullable(), percentage: z.number().nullable(),
    submitted: z.number().int().nonnegative(),
    scores: z.array(z.object({ judgeId: z.uuid(), score: z.discriminatedUnion('state', [
      z.object({ state: z.literal('VISIBLE'), points: z.number().int().nonnegative() }),
      z.object({ state: z.enum(['HIDDEN', 'PENDING']) }),
    ]) })),
  })),
})
export type Standings = z.infer<typeof standingsSchema>
