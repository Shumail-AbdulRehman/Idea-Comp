import { z } from 'zod'
import { HttpError } from '../../app/host.js'
import type { Competition, Prisma } from '../../generated/prisma/client.js'

type EventStorage = Pick<Prisma.TransactionClient, 'competition'>

export function findCurrentEvent(db: EventStorage) {
  return db.competition.findFirst({ where: { isCurrent: true } })
}

export async function requireCurrentEvent(db: EventStorage) {
  const event = await findCurrentEvent(db)
  if (!event) throw new HttpError(404, 'COMPETITION_NOT_FOUND', 'There is no current event. Create one in Events.')
  return event
}

export async function requireEventById(db: EventStorage, eventId: unknown) {
  const id = z.uuid().safeParse(eventId)
  const event = id.success ? await db.competition.findUnique({ where: { id: id.data } }) : null
  if (!event) throw new HttpError(404, 'EVENT_NOT_FOUND', 'Event not found.')
  return event
}

export function assertEventNotCompleted(event: Pick<Competition, 'status'>) {
  if (event.status === 'COMPLETED') throw new HttpError(409, 'EVENT_COMPLETED', 'This event is completed and read-only.')
}
