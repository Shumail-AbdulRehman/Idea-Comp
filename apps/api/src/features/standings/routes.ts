import { standingsSchema } from '@pitchrank/contracts/standings'
import { rankStandings } from '@pitchrank/contracts/ranking'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import { requireCurrentEvent } from '../lifecycle/event-scope.js'
import { retrySerializable } from '../lifecycle/service.js'
import { principalOf, requireJudgeAssignment, requireRole } from '../session/boundary.js'

export const feature: FeatureRegistration = {
  path: '/standings',
  register(router, { storage, requireSession }) {
    router.get('/', requireSession, requireRole('JUDGE'), async (_request, response) => {
      response.setHeader('Cache-Control', 'no-store')
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const principal = principalOf(response)
      const result = await retrySerializable(storage.serializable, async db => {
        const event = await requireCurrentEvent(db)
        await requireJudgeAssignment(principal, db, event.id)
        const assignments = await db.judgeAssignment.findMany({ where: { competitionId: event.id, judge: { role: 'JUDGE', ...(event.status === 'SETUP' ? { active: true } : {}) } },
          orderBy: { seat: 'asc' }, include: { judge: { select: { displayName: true } } } })
        const { _count: criterionCount, _sum } = await db.criterion.aggregate({
          where: { competitionId: event.id, active: true }, _count: true, _sum: { maxPoints: true },
        })
        const maximumPerJudge = _sum.maxPoints ?? 0
        const teams = await db.team.findMany({ where: { competitionId: event.id, active: true }, orderBy: { pitchOrder: 'asc' },
          select: { id: true, name: true, project: true, pitchOrder: true, ballots: {
            where: { status: 'SUBMITTED' }, select: { judgeId: true, scores: { where: { criterion: { active: true } }, select: { points: true } } },
          } } })
        const ids = assignments.map(assignment => assignment.judgeId)
        const ranked = criterionCount && event.status !== 'SETUP' ? rankStandings(teams.map(team => ({
          ...team, ballots: team.ballots.map(ballot => ({ judgeId: ballot.judgeId, submitted: true, scores: ballot.scores.map(score => score.points) })),
        })), ids, principal.account.id, criterionCount, maximumPerJudge) : teams.map(team => ({
          teamId: team.id, rank: null, total: null, percentage: null, submitted: 0,
          scores: ids.map(judgeId => ({ judgeId, score: { state: 'PENDING' as const } })),
        }))
        const byId = new Map(teams.map(({ id, name, project, pitchOrder }) => [id, { id, name, project, pitchOrder }]))
        return {
          competitionId: event.id, name: event.name, status: event.status,
          panel: assignments.map(({ judgeId, seat, judge }) => ({ id: judgeId, name: judge.displayName, seat, viewer: judgeId === principal.account.id })),
          maximum: maximumPerJudge * ids.length, expectedBallots: teams.length * ids.length,
          submittedBallots: ranked.reduce((sum, team) => sum + team.submitted, 0),
          teams: ranked.map(team => ({ ...team, ...byId.get(team.teamId)! })),
        }
      })
      response.json(standingsSchema.parse(result))
    })
  },
}
