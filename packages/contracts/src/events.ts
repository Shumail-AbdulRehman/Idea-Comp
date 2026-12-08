import { z } from 'zod'
import { criterionMaxPointsSchema } from '@pitchrank/contracts/criteria'
import { competitionStatusSchema } from '@pitchrank/contracts/dashboard'
import { eventTracksSchema } from '@pitchrank/contracts/tracks'

const countSchema = z.number().int().nonnegative()
const eventDateSchema = z.iso.datetime().nullable()

export const eventSummarySchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  edition: z.string().nullable(),
  tracks: eventTracksSchema,
  status: competitionStatusSchema,
  isCurrent: z.boolean(),
  createdAt: eventDateSchema,
  startedAt: eventDateSchema,
  completedAt: eventDateSchema,
  teamCount: countSchema,
  activeTeamCount: countSchema,
  judgeCount: countSchema,
  activeCriterionCount: countSchema,
  highestCriterionPoints: criterionMaxPointsSchema.nullable().optional(),
  submittedBallots: countSchema,
  requiredBallots: countSchema,
  winnerTeamName: z.string().min(1).nullable(),
}).refine(event => event.status === 'COMPLETED' || event.winnerTeamName === null, {
  path: ['winnerTeamName'], message: 'Only completed events can have a winner.',
})

function creationTime(event: EventSummary): number {
  return event.createdAt === null ? -Infinity : Date.parse(event.createdAt)
}

export const eventsListSchema = z.array(eventSummarySchema).refine(events => events.every((event, index) => {
  const previous = events[index - 1]
  return previous === undefined || (!event.isCurrent && (previous.isCurrent || creationTime(previous) >= creationTime(event)))
}), 'List the current event first, followed by other events from newest to oldest.')

export const createEventInput = z.object({
  name: z.string().trim().min(1).max(120),
  edition: z.string().trim().max(120).optional(),
  tracks: eventTracksSchema.optional(),
  criteriaSource: z.discriminatedUnion('type', [
    z.object({ type: z.literal('copy'), eventId: z.uuid() }).strict(),
    z.object({ type: z.literal('none') }).strict(),
  ]),
}).strict()

export type EventSummary = z.infer<typeof eventSummarySchema>
export type EventsList = z.infer<typeof eventsListSchema>
export type CreateEventInput = z.infer<typeof createEventInput>
