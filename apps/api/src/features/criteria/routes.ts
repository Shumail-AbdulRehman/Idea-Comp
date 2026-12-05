import { z } from 'zod'
import {
  addCriterionInput, criteriaEditMode, criteriaViewSchema, editCriterionInput, reorderCriteriaInput,
} from '@pitchrank/contracts/criteria'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import type { Competition, Prisma } from '../../generated/prisma/client.js'
import { assertEventNotCompleted, requireEventById } from '../lifecycle/event-scope.js'
import { retrySerializable } from '../lifecycle/service.js'
import { principalOf, requireRole } from '../session/boundary.js'

function read<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value)
  if (!result.success) throw new HttpError(400, 'INVALID_CRITERIA_INPUT', 'Check the criterion fields and their values.')
  return result.data
}

function assertFullEdit(event: Competition) {
  if (criteriaEditMode(event.status) !== 'full') {
    throw new HttpError(409, 'CRITERIA_LOCKED', 'Points are locked while judging is open so submitted ballots stay valid.')
  }
}

async function readCriteria(db: Prisma.TransactionClient, event: Competition) {
  const criteria = await db.criterion.findMany({
    where: { competitionId: event.id, active: true },
    orderBy: { displayOrder: 'asc' },
    select: { id: true, name: true, description: true, displayOrder: true, maxPoints: true },
  })
  return criteriaViewSchema.parse({
    eventId: event.id,
    status: event.status,
    criteria,
    maximumPerJudge: criteria.reduce((sum, criterion) => sum + criterion.maxPoints, 0),
    editable: criteriaEditMode(event.status),
  })
}

export const feature: FeatureRegistration = {
  path: '/organizer/criteria',
  register(router, { storage, requireSession }) {
    router.use((_request, response, next) => {
      response.setHeader('Cache-Control', 'no-store')
      next()
    })
    router.use(requireSession, requireRole('ORGANIZER'))

    function transact<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      return retrySerializable(storage.serializable, work).catch((error: unknown) => {
        if (error instanceof Error && 'code' in error && error.code === 'P2002') {
          throw new HttpError(409, 'CONCURRENT_UPDATE', 'Another change finished first. Reload and try again.')
        }
        throw error
      })
    }

    router.get('/:eventId', async (request, response) => {
      const view = await transact(async db => readCriteria(db, await requireEventById(db, request.params.eventId)))
      response.json(view)
    })

    router.post('/:eventId', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await requireEventById(db, request.params.eventId)
        assertEventNotCompleted(event)
        assertFullEdit(event)
        const data = read(addCriterionInput, request.body)
        const last = await db.criterion.findFirst({
          where: { competitionId: event.id },
          orderBy: { displayOrder: 'desc' },
          select: { displayOrder: true },
        })
        const criterion = await db.criterion.create({
          data: { ...data, competitionId: event.id, displayOrder: (last?.displayOrder ?? 0) + 1 },
          select: { id: true },
        })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'ADD_CRITERION', reference: criterion.id } })
        return readCriteria(db, event)
      })
      response.status(201).json(view)
    })

    router.patch('/:eventId/:criterionId', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await requireEventById(db, request.params.eventId)
        assertEventNotCompleted(event)
        const data = read(editCriterionInput, request.body)
        if (data.maxPoints !== undefined) assertFullEdit(event)
        const id = read(z.uuid(), request.params.criterionId)
        const updated = await db.criterion.updateMany({ where: { id, competitionId: event.id, active: true }, data })
        if (!updated.count) throw new HttpError(404, 'CRITERION_NOT_FOUND', 'This criterion is unavailable.')
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'EDIT_CRITERION', reference: id } })
        return readCriteria(db, event)
      })
      response.json(view)
    })

    router.put('/:eventId/order', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await requireEventById(db, request.params.eventId)
        assertEventNotCompleted(event)
        assertFullEdit(event)
        const { criterionIds } = read(reorderCriteriaInput, request.body)
        const stored = await db.criterion.findMany({
          where: { competitionId: event.id },
          orderBy: { displayOrder: 'asc' },
          select: { id: true, active: true, displayOrder: true },
        })
        const active = stored.filter(criterion => criterion.active)
        const activeIds = new Set(active.map(criterion => criterion.id))
        if (criterionIds.length !== active.length || criterionIds.some(id => !activeIds.has(id))) {
          throw new HttpError(400, 'INVALID_CRITERIA_ORDER', 'Include every active criterion from this event exactly once.')
        }
        // Vacate the active positions before assigning them in the new order.
        const lastOrder = stored.at(-1)?.displayOrder ?? 0
        for (const [index, id] of criterionIds.entries()) {
          await db.criterion.update({ where: { id }, data: { displayOrder: lastOrder + index + 1 } })
        }
        for (const [index, { displayOrder }] of active.entries()) {
          await db.criterion.update({ where: { id: criterionIds[index]! }, data: { displayOrder } })
        }
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'REORDER_CRITERIA', reference: event.id } })
        return readCriteria(db, event)
      })
      response.json(view)
    })

    router.delete('/:eventId/:criterionId', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await requireEventById(db, request.params.eventId)
        assertEventNotCompleted(event)
        assertFullEdit(event)
        const id = read(z.uuid(), request.params.criterionId)
        const deleted = await db.criterion.deleteMany({ where: { id, competitionId: event.id, active: true } })
        if (!deleted.count) throw new HttpError(404, 'CRITERION_NOT_FOUND', 'This criterion is unavailable.')
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'REMOVE_CRITERION', reference: id } })
        return readCriteria(db, event)
      })
      response.json(view)
    })
  },
}
