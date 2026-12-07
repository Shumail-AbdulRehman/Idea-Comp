import { rankResults } from '@pitchrank/contracts/ranking'
import { resultsSchema, type Results } from '@pitchrank/contracts/results'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import { requireEventById } from '../lifecycle/event-scope.js'
import { retrySerializable } from '../lifecycle/service.js'
import { requireRole } from '../session/boundary.js'

export const feature: FeatureRegistration = {
  path: '/results',
  register(router, { storage, requireSession }) {
    router.use((_request, response, next) => {
      response.setHeader('Cache-Control', 'no-store')
      next()
    })
    router.get('/:eventId', requireSession, requireRole('ORGANIZER'), async (request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')

      const result = await retrySerializable(storage.serializable, async (db): Promise<Results> => {
        const event = await requireEventById(db, request.params.eventId)
        if (event.status === 'SETUP') {
          throw new HttpError(409, 'RESULTS_NOT_READY', 'Standings are available once judging starts.')
        }

        const assignments = await db.judgeAssignment.findMany({
          where: { competitionId: event.id, judge: { role: 'JUDGE' } },
          orderBy: { seat: 'asc' },
          select: { judgeId: true, seat: true, judge: { select: { displayName: true } } },
        })
        const criteria = await db.criterion.findMany({
          where: { competitionId: event.id, active: true },
          select: { maxPoints: true },
        })
        const rubricMaximum = criteria.reduce((maximum, criterion) => maximum + criterion.maxPoints, 0)
        const teams = await db.team.findMany({
          where: { competitionId: event.id, active: true },
          select: {
            id: true, name: true, project: true, pitchOrder: true,
            ballots: {
              where: { status: 'SUBMITTED' },
              select: { judgeId: true, scores: { where: { criterion: { active: true } }, select: { points: true } } },
            },
          },
        })

        const panel = assignments.map(({ judgeId, seat, judge }) => ({ id: judgeId, name: judge.displayName, seat }))
        const { maximumPerJudge, maximum, teams: ranked } = rankResults(teams.map(({ id, pitchOrder, ballots }) => ({
          id,
          pitchOrder,
          ballots: ballots.map(ballot => ({
            judgeId: ballot.judgeId, submitted: true, scores: ballot.scores.map(score => score.points),
          })),
        })), panel.map(judge => judge.id), criteria.length, rubricMaximum)
        if (event.status === 'COMPLETED' && ranked.length !== teams.length) throw new Error('Completed competition has missing submissions')

        const details = new Map(teams.map(({ id, name, project, pitchOrder }) => [id, { id, name, project, pitchOrder }]))
        const result = {
          competitionId: event.id,
          name: event.name,
          panel,
          maximumPerJudge,
          maximum,
          teams: ranked.map(({ teamId, ...score }) => ({ ...details.get(teamId)!, ...score })),
        }
        if (event.status === 'COMPLETED') return { ...result, status: 'COMPLETED', final: true, waiting: [] }

        const rankedIds = new Set(ranked.map(team => team.teamId))
        const panelIds = new Set(panel.map(judge => judge.id))
        const waiting = teams
          .filter(team => !rankedIds.has(team.id))
          .sort((a, b) => a.pitchOrder - b.pitchOrder)
          .map(team => ({
            ...details.get(team.id)!,
            submitted: team.ballots.filter(ballot => panelIds.has(ballot.judgeId)).length,
          }))
        return { ...result, status: 'JUDGING', final: false, waiting }
      })

      response.json(resultsSchema.parse(result))
    })
  },
}
