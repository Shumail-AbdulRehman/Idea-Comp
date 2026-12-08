import { z } from 'zod'
import { trackNameSchema } from '@pitchrank/contracts/tracks'

export const registrationEntryIdSchema = z.string().trim().min(1).max(80)

export const publicRegistrationSchema = z.object({
  track: trackNameSchema.optional(),
  teamSize: z.number().int().min(1).max(21),
  degreeProgram: z.string().trim().min(1).max(180),
  semester: z.string().trim().min(1).max(80),
})

export const registrationSchema = publicRegistrationSchema.extend({
  leadSap: z.string().trim().min(1).max(100),
  leadEmail: z.string().trim().max(254).toLowerCase().pipe(z.email()),
  leadPhone: z.string().trim().min(1).max(100),
}).strict()

export const trackRegistrationSchema = z.strictObject({ track: trackNameSchema })
export const registrationRecordSchema = z.union([registrationSchema, trackRegistrationSchema])
  .transform((record): Partial<Registration> => record)
export const publicRegistrationRecordSchema = z.union([publicRegistrationSchema, trackRegistrationSchema])
  .transform((record): Partial<PublicRegistration> => record)

export const businessModelFields = [
  ['customerPainPoint', 'Customer pain point'],
  ['targetEndUserProfile', 'Target end user profile'],
  ['economicBuyer', 'Economic buyer'],
  ['beachheadMarketSegment', 'Beachhead market segment'],
  ['asIsState', 'As-is state (status quo)'],
  ['proposedSolution', 'Proposed solution (to-be)'],
  ['keyMeasurableImprovement', 'Key measurable improvement'],
  ['primaryMonetizationModel', 'Primary monetization model'],
  ['pricingAndValueCapture', 'Pricing and value capture details'],
  ['coreCapability', 'Core capability / secret sauce'],
  ['competitorsAndAlternatives', 'Competitors and status-quo alternatives'],
] as const

const businessText = z.string().trim().min(1).max(12_000)
type BusinessKey = (typeof businessModelFields)[number][0]
export const businessModelSchema = z.strictObject(
  Object.fromEntries(businessModelFields.map(([key]) => [key, businessText])) as Record<BusinessKey, typeof businessText>,
)

export type Registration = z.infer<typeof registrationSchema>
export type PublicRegistration = z.infer<typeof publicRegistrationSchema>
export type BusinessModel = z.infer<typeof businessModelSchema>
