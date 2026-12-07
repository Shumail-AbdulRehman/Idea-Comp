import { z } from 'zod'
import { MAX_PANEL_SIZE } from '@pitchrank/contracts/ranking'

export const resultsSchema = z.object({
  competitionId: z.uuid(),
  name: z.string(),
  status: z.literal('COMPLETED'),
  panel: z.array(z.object({
    id: z.uuid(),
    name: z.string(),
    seat: z.number().int().positive().max(MAX_PANEL_SIZE),
  })).min(1).max(MAX_PANEL_SIZE),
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
    average: z.number().positive(),
    percentage: z.number().min(0).max(100),
    judgeTotals: z.array(z.object({
      judgeId: z.uuid(),
      total: z.number().int().positive(),
    })).min(1).max(MAX_PANEL_SIZE),
  })),
})

export type Results = z.infer<typeof resultsSchema>
