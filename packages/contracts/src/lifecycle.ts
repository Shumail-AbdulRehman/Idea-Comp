import { z } from 'zod'
import { ballotStatusSchema, competitionStatusSchema } from '@pitchrank/contracts/dashboard'

export const presenterCommand = z.discriminatedUnion('action', [
  z.object({ action: z.literal('select'), teamId: z.uuid().nullable() }).strict(),
  z.object({ action: z.enum(['previous', 'next']) }).strict(),
])

export const lifecycleCommand = z.object({
  action: z.enum(['start', 'close', 'reopen']),
}).strict()

export const presentationSchema = z.object({
  competitionId: z.uuid(),
  name: z.string().min(1),
  logoUrl: z.url({ protocol: /^https$/ }).nullable().optional(),
  status: competitionStatusSchema,
  currentTeamId: z.uuid().nullable(),
  judges: z.array(z.object({ id: z.uuid(), name: z.string(), seat: z.number().int().positive() })),
  teams: z.array(z.object({
    id: z.uuid(), name: z.string(), project: z.string(), pitchOrder: z.number().int().positive(),
    ballots: z.array(z.object({ judgeId: z.uuid(), status: ballotStatusSchema })),
  })),
  required: z.number().int().nonnegative(),
  submitted: z.number().int().nonnegative(),
})

export type Presentation = z.infer<typeof presentationSchema>
export type PresenterCommand = z.infer<typeof presenterCommand>
export type LifecycleCommand = z.infer<typeof lifecycleCommand>
