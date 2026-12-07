import { z } from 'zod'
import { MAX_PANEL_SIZE } from '@pitchrank/contracts/ranking'

export const roleSchema = z.enum(['JUDGE', 'ORGANIZER'])
export const competitionStatusSchema = z.enum(['SETUP', 'JUDGING', 'COMPLETED'])
export const ballotStatusSchema = z.enum(['NOT_STARTED', 'SUBMITTED'])

const nonnegativeInt = z.number().int().nonnegative()
const displayName = z.string().trim().min(1)

const teamSummarySchema = z.object({
  id: z.string().min(1),
  name: displayName,
  project: displayName,
  pitchOrder: z.number().int().positive(),
})

export const dashboardSchema = z.object({
  viewer: z.object({
    name: displayName,
    role: z.literal('JUDGE'),
    seat: z.number().int().positive().max(MAX_PANEL_SIZE),
    panelSize: z.number().int().positive().max(MAX_PANEL_SIZE),
  }),
  event: z.object({
    id: z.string().min(1),
    name: displayName,
    status: competitionStatusSchema,
    logoUrl: z.url({ protocol: /^https$/ }).nullable().optional(),
    criterionCount: nonnegativeInt,
  }),
  progress: z.object({
    total: nonnegativeInt,
    submitted: nonnegativeInt,
    untouched: nonnegativeInt,
  }).refine(({ total, submitted, untouched }) => total === submitted + untouched),
  presenter: teamSummarySchema.extend({
    ballotStatus: ballotStatusSchema,
  }).nullable(),
  upcoming: z.array(teamSummarySchema).max(3),
  recent: z.array(z.object({
    team: teamSummarySchema,
    submittedAt: z.iso.datetime(),
    score: nonnegativeInt,
    maxScore: z.number().int().positive(),
  }).refine(({ score, maxScore }) => score <= maxScore)).max(3),
})

export type DashboardData = z.infer<typeof dashboardSchema>
export type BallotStatus = z.infer<typeof ballotStatusSchema>
export type CompetitionStatus = z.infer<typeof competitionStatusSchema>
