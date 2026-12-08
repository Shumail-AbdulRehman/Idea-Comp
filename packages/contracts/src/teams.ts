import { z } from 'zod'
import { teamMemberRecord } from '@pitchrank/contracts/configuration'
import { ballotStatusSchema } from '@pitchrank/contracts/dashboard'
import { businessModelSchema, publicRegistrationRecordSchema, registrationEntryIdSchema, registrationRecordSchema } from '@pitchrank/contracts/registration'

export const judgeTeamsSchema = z.object({
  competitionId: z.uuid(),
  panelSize: z.number().int().positive(),
  teamSummaries: z.array(z.object({
    id: z.uuid(),
    name: z.string().min(1),
    project: z.string().min(1),
    pitchOrder: z.number().int().positive(),
    ballotStatus: ballotStatusSchema,
    panelSubmitted: z.number().int().nonnegative(),
  })),
})

export type JudgeTeams = z.infer<typeof judgeTeamsSchema>

export const teamProfileSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  project: z.string(),
  pitchOrder: z.number().int().positive(),
  description: z.string().nullable(),
  teamLead: z.string().nullable(),
  organization: z.string().nullable(),
  members: z.array(z.string()),
  registrationEntryId: registrationEntryIdSchema.nullish(),
  registration: publicRegistrationRecordSchema.nullish(),
  businessModel: businessModelSchema.nullish(),
})

export type TeamProfile = z.infer<typeof teamProfileSchema>

export const teamDetailsSchema = teamProfileSchema.extend({
  registration: registrationRecordSchema.nullish(),
  members: z.array(teamMemberRecord),
  legacyMemberNotes: z.string().nullish(),
})

export type TeamDetails = z.infer<typeof teamDetailsSchema>
