import { lifecycleCommand, presenterCommand, presentationSchema } from '@pitchrank/contracts/lifecycle'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { principalOf, requireRole } from '../session/boundary.js'
import { requireCurrentEvent } from './event-scope.js'
import { loadPresentation, nextCompetitionState, retrySerializable, selectPresenter } from './service.js'

async function loadCurrentPresentation(db: Prisma.TransactionClient) {
  const event = await requireCurrentEvent(db)
  return loadPresentation(db, event.slug)
}

export const feature: FeatureRegistration = {
  path: '/organizer/presentation',
  register(router, { storage, requireSession }) {
    router.use(requireSession, requireRole('ORGANIZER'))
    router.use((_request, response, next) => { response.setHeader('Cache-Control', 'no-store'); next() })

    router.get('/', async (_request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      response.json(presentationSchema.parse(await retrySerializable(storage.serializable, loadCurrentPresentation)))
    })

    router.patch('/presenter', async (request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const command = presenterCommand.safeParse(request.body)
      if (!command.success) throw new HttpError(400, 'INVALID_PRESENTER', 'Choose an active team or a sequence action.')
      const actorId = principalOf(response).account.id
      const result = await retrySerializable(storage.serializable, async db => {
        const view = await loadCurrentPresentation(db)
        const currentTeamId = selectPresenter(view, command.data)
        if (currentTeamId !== view.currentTeamId) {
          await db.competition.update({ where: { id: view.competitionId }, data: { currentTeamId } })
          await db.auditEvent.create({ data: { competitionId: view.competitionId, actorId, operation: 'SET_PRESENTER', reference: currentTeamId } })
        }
        return { ...view, currentTeamId }
      })
      response.json(presentationSchema.parse(result))
    })

    router.post('/lifecycle', async (request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const command = lifecycleCommand.safeParse(request.body)
      if (!command.success) throw new HttpError(400, 'INVALID_TRANSITION', 'Choose a valid judging action.')
      const actorId = principalOf(response).account.id
      const result = await retrySerializable(storage.serializable, async db => {
        const view = await loadCurrentPresentation(db)
        const action = command.data.action
        const criterionCount = action === 'start'
          ? await db.criterion.count({ where: { competitionId: view.competitionId, active: true } })
          : 0
        const status = nextCompetitionState(view, action, criterionCount)
        await db.competition.update({ where: { id: view.competitionId }, data: {
          status,
          ...(action === 'start' ? { startedAt: new Date() } : {}),
          completedAt: action === 'close' ? new Date() : null,
        } })
        await db.auditEvent.create({ data: { competitionId: view.competitionId, actorId, operation: action.toUpperCase() + '_JUDGING' } })
        return { ...view, status }
      })
      response.json(presentationSchema.parse(result))
    })
  },
}
