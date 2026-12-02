import { z } from 'zod'
import { ballotStatusSchema, competitionStatusSchema } from '@pitchrank/contracts/dashboard'
import { teamProfileSchema } from '@pitchrank/contracts/teams'

const score = z.object({ criterionId: z.uuid(), points: z.number().int().min(1).max(5) }).strict()
export const ballotWrite = z.object({
  scores: z.array(score).max(100),
  remarks: z.string().trim().max(3000),
}).strict()

export const ballotSchema = z.object({
  competitionId: z.uuid(),
  eventName: z.string().min(1),
  eventStatus: competitionStatusSchema,
  team: teamProfileSchema,
  criteria: z.array(z.object({ id: z.uuid(), name: z.string(), description: z.string().nullable() })),
  nextTeamId: z.uuid().nullable(),
  ballot: z.object({
    status: ballotStatusSchema,
    scores: z.array(score),
    remarks: z.string(),
    submittedAt: z.iso.datetime().nullable(),
  }),
})

export type BallotData = z.infer<typeof ballotSchema>
export type BallotWrite = z.infer<typeof ballotWrite>
