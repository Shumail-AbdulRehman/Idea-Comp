import { dashboardSchema } from '@pitchrank/contracts/dashboard'
import { z } from 'zod'
import { judgeTeamsSchema } from '@pitchrank/contracts/teams'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import type { Storage } from '../../storage/client.js'
import { principalOf, requireJudgeAssignment, requireRole } from '../session/boundary.js'
import type { Principal } from '../session/service.js'
import { requireCurrentEvent } from '../lifecycle/event-scope.js'
import { loadTeamDetails } from './team-profile.js'
import { buildDashboard, buildTeamList } from './service.js'
import type { JudgeViewInput } from './service.js'

const teamFields = { id: true, name: true, project: true, pitchOrder: true } as const

async function loadJudgeView(storage: Storage, principal: Principal, includePanelCounts: boolean) {
  return storage.serializable(async db => {
    const event = await requireCurrentEvent(db)
    const assignment = await requireJudgeAssignment(principal, db, event.id)
    const criteria = await db.criterion.aggregate({
      where: { competitionId: event.id, active: true }, _count: true, _sum: { maxPoints: true },
    })
    const panelSize = await db.judgeAssignment.count({ where: { competitionId: event.id,
      judge: { role: 'JUDGE', ...(event.status === 'SETUP' ? { active: true } : {}) },
    } })
    const rosterFilter = { competitionId: event.id, active: true }
    const teams = await db.team.findMany({ where: rosterFilter, select: teamFields })
    const owned = await db.ballot.findMany({
      where: { competitionId: event.id, judgeId: principal.account.id, status: 'SUBMITTED', team: { active: true } },
      select: { teamId: true, status: true, submittedAt: true, scores: {
        where: { criterion: { active: true } }, select: { points: true },
      } },
    })
    const counts = includePanelCounts ? await db.ballot.groupBy({
      by: ['teamId'],
      where: { competitionId: event.id, status: 'SUBMITTED', team: { active: true } },
      _count: { _all: true },
    }) : []
    const input: JudgeViewInput = {
      viewer: { name: principal.account.displayName, role: 'JUDGE', seat: assignment.seat, panelSize },
      event: {
        id: event.id, name: event.name, logoUrl: event.logoUrl, status: event.status, currentTeamId: event.currentTeamId,
        criterionCount: criteria._count, maxScore: criteria._sum.maxPoints ?? 0,
      },
      teams,
      ownedBallots: owned.map(ballot => ({ ...ballot, scores: ballot.scores.map(score => score.points) })),
    }
    return { input, counts: new Map(counts.map(entry => [entry.teamId, entry._count._all])) }
  })
}

export const feature: FeatureRegistration = {
  path: '/judge',
  register(router, { requireSession, storage }) {
    router.use(requireSession, requireRole('JUDGE'))
    router.use((_request, response, next) => {
      response.setHeader('Cache-Control', 'no-store')
      next()
    })
    router.get('/dashboard', async (_request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const { input } = await loadJudgeView(storage, principalOf(response), false)
      response.json(dashboardSchema.parse(buildDashboard(input)))
    })
    router.get('/teams/:teamId', async (request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const principal = principalOf(response)
      const profile = await storage.serializable(async db => {
        const event = await requireCurrentEvent(db)
        await requireJudgeAssignment(principal, db, event.id)
        const id = z.uuid().safeParse(request.params.teamId)
        if (!id.success) throw new HttpError(400, 'INVALID_TEAM', 'Choose a valid team.')
        return loadTeamDetails(db, event.id, id.data)
      })
      response.json(profile)
    })
    router.get('/teams', async (_request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const { input, counts } = await loadJudgeView(storage, principalOf(response), true)
      response.json(judgeTeamsSchema.parse(buildTeamList(input, counts)))
    })
  },
}
