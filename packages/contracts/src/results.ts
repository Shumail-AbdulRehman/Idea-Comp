import { z } from 'zod'

export const resultsSchema = z.object({
  competitionId: z.uuid(),
  name: z.string(),
  status: z.literal('COMPLETED'),
  panel: z.array(z.object({
    id: z.uuid(),
    name: z.string(),
    seat: z.number().int().positive(),
  })),
  maximumPerJudge: z.number().int().positive(),
  maximum: z.number().int().positive(),
  teams: z.array(z.object({
    id: z.uuid(),
    name: z.string(),
    project: z.string(),
    pitchOrder: z.number().int().positive(),
    rank: z.number().int().positive(),
    tied: z.boolean(),
    total: z.number().int().positive(),
    percentage: z.number().min(0).max(100),
    judgeTotals: z.array(z.object({
      judgeId: z.uuid(),
      total: z.number().int().positive(),
    })),
  })),
})

export type Results = z.infer<typeof resultsSchema>
