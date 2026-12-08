import { createEventInput, eventSummarySchema, eventsListSchema } from '@pitchrank/contracts/events'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { retrySerializable } from '../lifecycle/service.js'
import { principalOf, requireRole } from '../session/boundary.js'
import { createEvent, listEvents, makeEventCurrent, readEvent, summarizeEvent } from './service.js'

export const feature: FeatureRegistration = {
  path: '/organizer/events',
  register(router, { storage, requireSession }) {
    router.use((_request, response, next) => {
      response.setHeader('Cache-Control', 'no-store')
      next()
    })
    router.use(requireSession, requireRole('ORGANIZER'))

    function transact<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      return retrySerializable(storage.serializable, work)
    }

    router.get('/', async (_request, response) => {
      response.json(eventsListSchema.parse(await transact(listEvents)))
    })

    router.get('/:eventId', async (request, response) => {
      const result = await transact(db => readEvent(db, request.params.eventId))
      response.json(eventSummarySchema.parse(result))
    })

    router.post('/', async (request, response) => {
      const input = createEventInput.safeParse(request.body)
      if (!input.success) {
        const trackIssue = input.error.issues.find(issue => issue.path[0] === 'tracks')
        throw new HttpError(400, 'INVALID_EVENT_INPUT', trackIssue?.message ?? 'Check the event name, edition and criteria source.')
      }
      const actorId = principalOf(response).account.id
      const result = await transact(async db => {
        const event = await createEvent(db, actorId, input.data)
        return eventSummarySchema.parse(await summarizeEvent(db, event))
      })
      response.status(201).json(result)
    })

    router.post('/:eventId/current', async (request, response) => {
      const actorId = principalOf(response).account.id
      const result = await transact(async db => {
        const event = await makeEventCurrent(db, actorId, request.params.eventId)
        return eventSummarySchema.parse(await summarizeEvent(db, event))
      })
      response.json(result)
    })
  },
}
