import { randomBytes, randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import {
  brandingInput, csvInput, csvPreviewSchema, judgeChanges, judgeInput, registeredTeamInput, setupSchema, teamChanges, teamMemberRecord,
} from '@pitchrank/contracts/configuration'
import { MAX_PANEL_SIZE } from '@pitchrank/contracts/ranking'
import { registrationRecordSchema } from '@pitchrank/contracts/registration'
import { eventTrackChangeSchema } from '@pitchrank/contracts/tracks'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import type { Competition, Prisma } from '../../generated/prisma/client.js'
import { assertEventNotCompleted, requireEventById } from '../lifecycle/event-scope.js'
import { retrySerializable } from '../lifecycle/service.js'
import { principalOf, requireRole } from '../session/boundary.js'
import { assertSetup, readSetup, reviewCsv } from './service.js'
import { changeEventTracks, eventTrack, unknownTrackMessage } from './event-tracks.js'

function read<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value)
  if (!result.success) throw new HttpError(400, 'INVALID_SETUP_INPUT', 'Check the required fields and input lengths.')
  return result.data
}

function generateJudgeLoginId() {
  return 'PR-' + randomBytes(6).toString('hex').toUpperCase()
}

function teamHasScores(teamName: string) {
  return new HttpError(409, 'TEAM_HAS_SCORES', `Judges have submitted scores for ${teamName}. Deactivate it instead.`)
}

function checkedTrack(event: Competition, track: string) {
  const name = eventTrack(event.tracks, track)
  if (!name) throw new HttpError(400, 'UNKNOWN_TRACK', unknownTrackMessage(track))
  return name
}

export const feature: FeatureRegistration = {
  path: '/organizer/setup',
  register(router, { storage, requireSession }) {
    router.use(requireSession, requireRole('ORGANIZER'))
    router.use((_request, response, next) => { response.setHeader('Cache-Control', 'no-store'); next() })

    function transact<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      return retrySerializable(storage.serializable, work).catch((error: unknown) => {
        if (error instanceof Error && 'code' in error && error.code === 'P2002') {
          throw new HttpError(409, 'DUPLICATE_VALUE', 'That registration entry ID, pitch number, or judge place is already in use.')
        }
        throw error
      })
    }

    function changeSetup<T>(eventId: string, work: (db: Prisma.TransactionClient, event: Competition) => Promise<T>) {
      return transact(async db => {
        const event = await requireEventById(db, eventId)
        assertEventNotCompleted(event)
        return work(db, event)
      })
    }

    router.get('/:eventId', async (request, response) => {
      const view = await transact(async db => readSetup(db, await requireEventById(db, request.params.eventId)))
      response.json(setupSchema.parse(view))
    })
    router.patch('/:eventId/branding', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const data = read(brandingInput, request.body)
        const updated = await db.competition.update({ where: { id: event.id }, data: { ...data, logoUrl: data.logoUrl || null } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'UPDATE_BRANDING' } })
        return readSetup(db, updated)
      })
      response.json(setupSchema.parse(view))
    })
    router.patch('/:eventId/tracks', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const change = eventTrackChangeSchema.safeParse(request.body)
        if (!change.success) {
          throw new HttpError(400, 'INVALID_EVENT_TRACKS', change.error.issues[0]?.message ?? 'Check the track change.')
        }
        const updated = await changeEventTracks(db, event, change.data)
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'UPDATE_EVENT_TRACKS' } })
        return readSetup(db, updated)
      })
      response.json(setupSchema.parse(view))
    })
    router.post('/:eventId/teams', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const data = read(registeredTeamInput, request.body)
        if (data.registration.track !== undefined) data.registration.track = checkedTrack(event, data.registration.track)
        else if (event.tracks.length) throw new HttpError(400, 'TRACK_REQUIRED', 'Choose a track for this team.')
        const team = await db.team.create({ data: { ...data, competitionId: event.id } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'ADD_TEAM', reference: team.id } })
        return readSetup(db, event)
      })
      response.status(201).json(setupSchema.parse(view))
    })
    router.patch('/:eventId/teams/:id', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const id = read(z.uuid(), request.params.id)
        const data = read(teamChanges, request.body)
        const where = { id, competitionId: event.id }
        const team = await db.team.findUnique({ where, select: { active: true, registration: true, members: true } })
        if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'This team is unavailable.')
        if (data.members !== undefined || data.registration !== undefined) {
          const previousRegistration = team.registration ? registrationRecordSchema.parse(team.registration) : undefined
          const previousSize = previousRegistration?.teamSize
          if (data.registration) {
            const track = data.registration.track === undefined ? previousRegistration?.track : checkedTrack(event, data.registration.track)
            const previousFields = data.registration.teamSize === undefined ? previousRegistration : undefined
            data.registration = { ...previousFields, ...data.registration, ...(track === undefined ? {} : { track }) }
          }
          const size = data.registration?.teamSize ?? previousSize
          if (size !== undefined && (data.members !== undefined || size !== previousSize)) {
            const members = data.members ?? teamMemberRecord.array().parse(team.members)
            if (size !== members.length + 1) throw new HttpError(400, 'TEAM_SIZE_MISMATCH', 'Team size must include the team lead and all additional members.')
          }
        }
        await db.team.update({ where, data })
        if (data.active === false && event.currentTeamId === id) {
          await db.competition.update({ where: { id: event.id }, data: { currentTeamId: null } })
        }
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'EDIT_TEAM', reference: id } })
        if (data.active !== undefined && data.active !== team.active) {
          const operation = data.active ? 'ACTIVATE_TEAM' : 'DEACTIVATE_TEAM'
          await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation, reference: id } })
        }
        return readSetup(db, event)
      })
      response.json(setupSchema.parse(view))
    })

    router.delete('/:eventId/teams/:id', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const id = read(z.uuid(), request.params.id)
        const where = { id, competitionId: event.id }
        const team = await db.team.findUnique({ where, select: {
          name: true, _count: { select: { ballots: { where: { status: 'SUBMITTED' } } } },
        } })
        if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'This team is unavailable.')
        if (team._count.ballots) throw teamHasScores(team.name)
        if (event.currentTeamId === id) await db.competition.update({ where: { id: event.id }, data: { currentTeamId: null } })
        await db.team.delete({ where })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'REMOVE_TEAM', reference: id } })
        return readSetup(db, event)
      })
      response.json(setupSchema.parse(view))
    })

    router.post('/:eventId/csv/preview', async (request, response) => {
      const preview = await changeSetup(request.params.eventId, async (_db, event) => {
        assertSetup(event.status, 'CSV preview')
        return reviewCsv(read(csvInput, request.body).csv, event.tracks)
      })
      response.json(csvPreviewSchema.parse(preview))
    })
    router.post('/:eventId/csv/import', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        assertSetup(event.status, 'CSV import')
        const { csv } = read(csvInput, request.body)
        const preview = reviewCsv(csv, event.tracks)
        if (preview.errors.length) throw new HttpError(400, 'INVALID_CSV', 'Fix the CSV errors before importing.')
        const scoredTeam = await db.team.findFirst({
          where: { competitionId: event.id, ballots: { some: { status: 'SUBMITTED' } } }, select: { name: true },
        })
        if (scoredTeam) throw teamHasScores(scoredTeam.name)
        await db.competition.update({ where: { id: event.id }, data: { currentTeamId: null } })
        await db.team.deleteMany({ where: { competitionId: event.id } })
        await db.team.createMany({ data: preview.rows.map(team => ({ ...team, competitionId: event.id })) })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'IMPORT_TEAM_ROSTER' } })
        return readSetup(db, event)
      })
      response.json(setupSchema.parse(view))
    })
    router.post('/:eventId/judges', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const { displayName, password } = read(judgeInput, request.body)
        const seats = await db.judgeAssignment.findMany({ where: { competitionId: event.id }, select: { seat: true } })
        const occupied = new Set(seats.map(assignment => assignment.seat))
        const places = Array.from({ length: MAX_PANEL_SIZE }, (_, index) => index + 1)
        const seat = places.find(candidate => !occupied.has(candidate))
        if (seat === undefined) throw new HttpError(409, 'PANEL_FULL', 'This event already has 20 judges.')
        const judgeId = randomUUID()
        const loginId = generateJudgeLoginId()
        const passwordHash = await bcrypt.hash(password, 12)
        await db.user.create({ data: { id: judgeId, loginId, displayName, passwordHash, role: 'JUDGE' } })
        await db.judgeAssignment.create({ data: { competitionId: event.id, judgeId, seat } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'ASSIGN_JUDGE', reference: judgeId } })
        return readSetup(db, event)
      })
      response.status(201).json(setupSchema.parse(view))
    })
    router.patch('/:eventId/judges/:id', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const judgeId = read(z.uuid(), request.params.id)
        const { displayName, password, active, regenerateLoginId } = read(judgeChanges, request.body)
        const assignment = await db.judgeAssignment.findUnique({ where: { competitionId_judgeId: { competitionId: event.id, judgeId } } })
        if (!assignment) throw new HttpError(404, 'JUDGE_NOT_FOUND', 'This judge is unavailable.')
        const passwordHash = password ? await bcrypt.hash(password, 12) : undefined
        const loginId = regenerateLoginId ? generateJudgeLoginId() : undefined
        await db.user.update({ where: { id: judgeId }, data: { displayName, passwordHash, active, loginId } })
        if (passwordHash || loginId || active === false) await db.session.updateMany({
          where: { userId: judgeId, revokedAt: null }, data: { revokedAt: new Date() },
        })
        const operation = loginId ? 'REGENERATE_JUDGE_LOGIN' : active === false ? 'DISABLE_JUDGE'
          : active === true ? 'ENABLE_JUDGE' : passwordHash ? 'RESET_JUDGE_PASSWORD' : 'EDIT_JUDGE'
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation, reference: judgeId } })
        return readSetup(db, event)
      })
      response.json(setupSchema.parse(view))
    })

    router.delete('/:eventId/judges/:id', async (request, response) => {
      const actorId = principalOf(response).account.id
      const view = await changeSetup(request.params.eventId, async (db, event) => {
        const judgeId = read(z.uuid(), request.params.id)
        const where = { competitionId: event.id, judgeId }
        const assignment = await db.judgeAssignment.findUnique({
          where: { competitionId_judgeId: where },
          select: { _count: { select: { ballots: { where: { status: 'SUBMITTED' } } } } },
        })
        if (!assignment) throw new HttpError(404, 'JUDGE_NOT_FOUND', 'This judge is unavailable.')
        if (assignment._count.ballots) throw new HttpError(409, 'JUDGE_HAS_SCORES', 'This judge has submitted ballots and cannot be removed.')
        await db.ballot.deleteMany({ where: { ...where, status: 'DRAFT' } })
        await db.judgeAssignment.delete({ where: { competitionId_judgeId: where } })
        await db.user.deleteMany({ where: { id: judgeId, role: 'JUDGE', assignments: { none: {} }, auditEvents: { none: {} } } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'REMOVE_JUDGE', reference: judgeId } })
        return readSetup(db, event)
      })
      response.json(setupSchema.parse(view))
    })
  },
}
