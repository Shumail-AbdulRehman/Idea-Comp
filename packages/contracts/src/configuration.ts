import { z } from 'zod'
import { competitionStatusSchema } from '@pitchrank/contracts/dashboard'
import { businessModelSchema, registrationEntryIdSchema, registrationRecordSchema, registrationSchema, trackRegistrationSchema } from '@pitchrank/contracts/registration'
import { eventTracksSchema } from '@pitchrank/contracts/tracks'

export const judgeLoginId = z.string().trim().toUpperCase().regex(/^PR-[0-9A-F]{12}$/)
export const emailInput = z.string().trim().max(254).toLowerCase().pipe(z.email())

export const teamMemberInput = z.object({
  name: z.string().trim().min(1).max(100),
  sap: z.string().trim().min(1).max(100),
  email: emailInput,
}).strict()
export const teamMemberRecord = teamMemberInput.extend({
  sap: teamMemberInput.shape.sap.nullable(),
  email: emailInput.nullable(),
})
export type TeamMember = z.infer<typeof teamMemberRecord>

const memberInput = z.array(teamMemberInput).max(20)
const optionalCopy = z.string().trim().max(2000).default('')
const teamShape = {
  name: z.string().trim().min(1).max(100),
  project: z.string().trim().min(1).max(180),
  pitchOrder: z.number().int().min(1).max(500),
  description: optionalCopy,
  teamLead: optionalCopy,
  organization: optionalCopy,
  members: memberInput.default([]),
  active: z.boolean().default(true),
}
export const teamInput = z.object(teamShape).strict()
const registrationFields = {
  registrationEntryId: registrationEntryIdSchema,
  registration: registrationSchema,
  businessModel: businessModelSchema,
}

export const registeredTeamInput = teamInput.extend({
  ...registrationFields,
  teamLead: z.string().trim().min(1).max(100),
}).refine(input => input.registration.teamSize === input.members.length + 1, {
  path: ['members'], message: 'Team size must include the team lead and all additional members.',
})
export const teamChanges = z.object({
  ...registrationFields,
  registration: registrationRecordSchema,
  name: teamShape.name, project: teamShape.project, pitchOrder: teamShape.pitchOrder,
  description: z.string().trim().max(2000), teamLead: z.string().trim().max(2000),
  organization: z.string().trim().max(2000),
  members: memberInput, active: z.boolean(),
}).partial().strict()
export const passwordInput = z.string().min(12).max(72).refine(value => new TextEncoder().encode(value).byteLength <= 72, 'Use no more than 72 password bytes.')
export const judgeInput = z.object({
  displayName: z.string().trim().min(1).max(100),
  password: passwordInput,
}).strict()
export const judgeChanges = z.object({
  displayName: z.string().trim().min(1).max(100), password: passwordInput, active: z.boolean(), regenerateLoginId: z.literal(true),
}).partial().strict()
export const brandingInput = z.object({
  name: z.string().trim().min(1).max(120),
  logoUrl: z.union([z.literal(''), z.url({ protocol: /^https$/ }).max(600)]),
}).strict()
export const csvInput = z.object({ csv: z.string().min(1).max(150_000) }).strict()
export const csvTeamSchema = teamInput.extend({ registration: trackRegistrationSchema.optional() })
export const csvPreviewSchema = z.object({
  rows: z.array(csvTeamSchema),
  errors: z.array(z.object({ row: z.number().int().nonnegative(), message: z.string() })),
})

export const setupSchema = z.object({
  competition: z.object({ id: z.uuid(), name: z.string(), slug: z.string(), logoUrl: z.string().nullable(), status: competitionStatusSchema, tracks: eventTracksSchema }),
  teams: z.array(z.object({
    ...teamInput.shape,
    id: z.uuid(),
    members: z.array(teamMemberRecord),
    registrationEntryId: registrationEntryIdSchema.nullish(),
    registration: registrationRecordSchema.nullish(),
    businessModel: businessModelSchema.nullish(),
    legacyMemberNotes: z.string().nullish(),
    submittedBallots: z.number().int().nonnegative().optional(),
  })),
  judges: z.array(z.object({
    id: z.uuid(), displayName: z.string(), loginId: judgeLoginId.nullable(), seat: z.number().int(), active: z.boolean(),
    submittedBallots: z.number().int().nonnegative().optional(),
    activeTeamBallots: z.number().int().nonnegative().optional(),
  })),
  rubric: z.array(z.object({ id: z.uuid(), name: z.string(), description: z.string().nullable(), displayOrder: z.number().int() })),
})

export type Setup = z.infer<typeof setupSchema>
export type TeamInput = z.infer<typeof teamInput>
