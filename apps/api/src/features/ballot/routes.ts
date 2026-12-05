import { z } from 'zod'
import { ballotSchema, ballotWrite } from '@pitchrank/contracts/ballot'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import { requireCurrentEvent } from '../lifecycle/event-scope.js'
import { retrySerializable } from '../lifecycle/service.js'
import { loadTeamProfile } from '../judge-read/team-profile.js'
import { principalOf, requireJudgeAssignment, requireRole } from '../session/boundary.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { assertJudgingOpen, invalidScore, validateBallotWrite } from './service.js'

const criteriaFields = { id: true, name: true, description: true, maxPoints: true } as const
async function loadBallot(db: Prisma.TransactionClient, competitionId: string, teamId: string, judgeId: string) {
  const [team, criteria, ballot] = await Promise.all([
    loadTeamProfile(db, competitionId, teamId),
    db.criterion.findMany({ where: { competitionId, active: true }, orderBy: { displayOrder: 'asc' }, select: criteriaFields }),
    db.ballot.findUnique({ where: { competitionId_judgeId_teamId: { competitionId, judgeId, teamId } },
      include: { scores: { select: { criterionId: true, points: true } } } }),
  ])
  const nextTeam = await db.team.findFirst({
    where: { competitionId, active: true, pitchOrder: { gt: team.pitchOrder },
      ballots: { none: { judgeId, status: 'SUBMITTED' } } },
    select: { id: true }, orderBy: { pitchOrder: 'asc' },
  })
  return { team, criteria, ballot, nextTeamId: nextTeam?.id ?? null }
}

function validateTeamId(raw: unknown) {
  const id = z.uuid().safeParse(raw)
  if (!id.success) throw new HttpError(400, 'INVALID_TEAM', 'Choose a valid team.')
  return id.data
}

export const feature: FeatureRegistration = {
  path: '/ballots',
  register(router, { storage, requireSession }) {
    router.use(requireSession)
    router.use((_request, response, next) => { response.setHeader('Cache-Control', 'no-store'); next() })
    const judge = requireRole('JUDGE')
    router.get('/:teamId', judge, async (request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const principal = principalOf(response)
      const result = await retrySerializable(storage.serializable, async db => {
        const event = await requireCurrentEvent(db)
        await requireJudgeAssignment(principal, db, event.id)
        const teamId = validateTeamId(request.params.teamId)
        const { ballot, ...rest } = await loadBallot(db, event.id, teamId, principal.account.id)
        return {
          ...rest, competitionId: event.id, eventName: event.name, eventStatus: event.status,
          ballot: ballot?.status === 'SUBMITTED' ? { status: ballot.status, scores: ballot.scores,
            remarks: ballot.remarks ?? '', submittedAt: ballot.submittedAt?.toISOString() ?? null }
            : { status: 'NOT_STARTED', scores: [], remarks: '', submittedAt: null },
        }
      })
      response.json(ballotSchema.parse(result))
    })
    router.put('/:teamId/submit', judge, async (request, response) => {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      const principal = principalOf(response)
      const judgeId = principal.account.id
      const result = await retrySerializable(storage.serializable, async db => {
        const event = await requireCurrentEvent(db)
        await requireJudgeAssignment(principal, db, event.id)
        const teamId = validateTeamId(request.params.teamId)
        const command = ballotWrite.safeParse(request.body)
        if (!command.success) {
          if (command.error.issues.every(({ path }) => path.length === 3 && path[0] === 'scores' && path[2] === 'points')) {
            throw invalidScore()
          }
          throw new HttpError(400, 'INVALID_BALLOT', 'Check the scores and remarks.')
        }
        assertJudgingOpen(event.status)
        const { team, criteria, ballot, nextTeamId } = await loadBallot(db, event.id, teamId, judgeId)
        validateBallotWrite(command.data, criteria, ballot?.status === 'SUBMITTED')
        const { scores, remarks } = command.data
        const data = { status: 'SUBMITTED' as const, remarks, submittedAt: new Date(), revision: (ballot?.revision ?? 0) + 1 }
        let ballotId: string
        if (ballot) {
          const updated = await db.ballot.updateMany({ where: { id: ballot.id, status: 'DRAFT' }, data })
          if (updated.count !== 1) throw new HttpError(409, 'BALLOT_LOCKED', 'This evaluation has been submitted and is final.')
          ballotId = ballot.id
          await db.score.deleteMany({ where: { ballotId } })
        } else {
          ballotId = (await db.ballot.create({ data: { ...data, competitionId: event.id, teamId, judgeId } })).id
        }
        await db.score.createMany({ data: scores.map(score => ({ ...score, ballotId, competitionId: event.id })) })
        return {
          competitionId: event.id, eventName: event.name, eventStatus: event.status, team, criteria, nextTeamId,
          ballot: { status: data.status, remarks, scores, submittedAt: data.submittedAt.toISOString() },
        }
      }).catch((error: unknown) => {
        if (error instanceof Error && 'code' in error && error.code === 'P2002') {
          throw new HttpError(409, 'BALLOT_LOCKED', 'This evaluation has been submitted and is final.')
        }
        throw error
      })
      response.json(ballotSchema.parse(result))
    })
  },
}
