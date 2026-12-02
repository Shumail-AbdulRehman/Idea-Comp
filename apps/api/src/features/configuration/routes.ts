import { randomBytes, randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import {
  brandingInput, csvInput, csvPreviewSchema, judgeChanges, judgeInput, registeredTeamInput, setupSchema, teamChanges, teamMemberRecord,
} from '@pitchrank/contracts/configuration'
import { registrationSchema } from '@pitchrank/contracts/registration'
import { HttpError, type FeatureRegistration } from '../../app/host.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { currentCompetition, retrySerializable } from '../lifecycle/service.js'
import { principalOf, requireRole } from '../session/boundary.js'
import { assertSetup, readSetup, reviewCsv } from './service.js'

function read<T>(schema: z.ZodType<T>, value: unknown) {
  const result = schema.safeParse(value)
  if (!result.success) throw new HttpError(400, 'INVALID_SETUP_INPUT', 'Check the required fields and input lengths.')
  return result.data
}

export const feature: FeatureRegistration = {
  path: '/organizer/setup',
  register(router, { config, storage, requireSession }) {
    router.use(requireSession, requireRole('ORGANIZER'))
    router.use((_request, response, next) => { response.setHeader('Cache-Control', 'no-store'); next() })
    const slug = config.COMPETITION_SLUG
    function transact<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
      if (!storage) throw new HttpError(503, 'STORAGE_UNAVAILABLE', 'Competition data is unavailable.')
      return retrySerializable(storage.serializable, work).catch((error: unknown) => {
        if (error instanceof Error && 'code' in error && error.code === 'P2002') {
          throw new HttpError(409, 'DUPLICATE_VALUE', 'That registration entry ID, pitch number, or judge place is already in use.')
        }
        throw error
      })
    }
    router.get('/', async (_request, response) => {
      response.json(setupSchema.parse(await transact(db => readSetup(db, slug))))
    })
    router.patch('/branding', async (request, response) => {
      const data = read(brandingInput, request.body)
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        await db.competition.update({ where: { id: event.id }, data: { ...data, logoUrl: data.logoUrl || null } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'UPDATE_BRANDING' } })
        return readSetup(db, slug)
      })
      response.json(setupSchema.parse(view))
    })
    router.post('/teams', async (request, response) => {
      const data = read(registeredTeamInput, request.body)
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        assertSetup(event.status)
        const team = await db.team.create({ data: { ...data, competitionId: event.id } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'ADD_TEAM', reference: team.id } })
        return readSetup(db, slug)
      })
      response.status(201).json(setupSchema.parse(view))
    })
    router.patch('/teams/:id', async (request, response) => {
      const id = read(z.uuid(), request.params.id)
      const data = read(teamChanges, request.body)
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        if (data.pitchOrder !== undefined || data.active !== undefined || data.registrationEntryId !== undefined) assertSetup(event.status)
        if (data.members !== undefined || data.registration !== undefined) {
          const team = await db.team.findFirst({
            where: { id, competitionId: event.id },
            select: { registration: true, members: true },
          })
          if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'This team is unavailable.')
          const previousSize = team.registration ? registrationSchema.parse(team.registration).teamSize : undefined
          const size = data.registration?.teamSize ?? previousSize
          if (size !== undefined && (data.members !== undefined || size !== previousSize)) {
            const members = data.members ?? teamMemberRecord.array().parse(team.members)
            if (size !== members.length + 1) throw new HttpError(400, 'TEAM_SIZE_MISMATCH', 'Team size must include the team lead and all additional members.')
          }
        }
        const result = await db.team.updateMany({ where: { id, competitionId: event.id }, data })
        if (!result.count) throw new HttpError(404, 'TEAM_NOT_FOUND', 'This team is unavailable.')
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'EDIT_TEAM', reference: id } })
        return readSetup(db, slug)
      })
      response.json(setupSchema.parse(view))
    })

    router.delete('/teams/:id', async (request, response) => {
      const id = read(z.uuid(), request.params.id)
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        assertSetup(event.status)
        const team = await db.team.findFirst({ where: { id, competitionId: event.id }, select: { id: true } })
        if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'This team is unavailable.')
        if (event.currentTeamId === id) await db.competition.update({ where: { id: event.id }, data: { currentTeamId: null } })
        await db.team.delete({ where: { id } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'REMOVE_TEAM', reference: id } })
        return readSetup(db, slug)
      })
      response.json(setupSchema.parse(view))
    })

    router.post('/csv/preview', async (request, response) => {
      const { csv } = read(csvInput, request.body)
      await transact(async db => assertSetup((await currentCompetition(db, slug)).status))
      response.json(csvPreviewSchema.parse(reviewCsv(csv)))
    })
    router.post('/csv/import', async (request, response) => {
      const { csv } = read(csvInput, request.body)
      const preview = reviewCsv(csv)
      if (preview.errors.length) throw new HttpError(400, 'INVALID_CSV', 'Fix the CSV errors before importing.')
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        assertSetup(event.status)
        await db.competition.update({ where: { id: event.id }, data: { currentTeamId: null } })
        await db.team.deleteMany({ where: { competitionId: event.id } })
        await db.team.createMany({ data: preview.rows.map(team => ({ ...team, competitionId: event.id })) })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'IMPORT_TEAM_ROSTER' } })
        return readSetup(db, slug)
      })
      response.json(setupSchema.parse(view))
    })
    router.post('/judges', async (request, response) => {
      const { displayName, password } = read(judgeInput, request.body)
      const loginId = 'PR-' + randomBytes(6).toString('hex').toUpperCase()
      const passwordHash = await bcrypt.hash(password, 12)
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        assertSetup(event.status)
        const seats = await db.judgeAssignment.findMany({ where: { competitionId: event.id }, select: { seat: true } })
        const seat = [1, 2, 3].find(candidate => !seats.some(assignment => assignment.seat === candidate))
        if (!seat) throw new HttpError(409, 'PANEL_FULL', 'The three judge places are filled. Remove a judge before adding another.')
        const judgeId = randomUUID()
        await db.user.create({ data: { id: judgeId, loginId, displayName, passwordHash, role: 'JUDGE' } })
        await db.judgeAssignment.create({ data: { competitionId: event.id, judgeId, seat } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'ASSIGN_JUDGE', reference: judgeId } })
        return readSetup(db, slug)
      })
      response.status(201).json(setupSchema.parse(view))
    })
    router.patch('/judges/:id', async (request, response) => {
      const judgeId = read(z.uuid(), request.params.id)
      const { displayName, password, active } = read(judgeChanges, request.body)
      const passwordHash = password ? await bcrypt.hash(password, 12) : undefined
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        const assignment = await db.judgeAssignment.findUnique({ where: { competitionId_judgeId: { competitionId: event.id, judgeId } } })
        if (!assignment) throw new HttpError(404, 'JUDGE_NOT_FOUND', 'This judge is unavailable.')
        await db.user.update({ where: { id: judgeId }, data: { displayName, passwordHash, active } })
        if (passwordHash || active === false) await db.session.updateMany({
          where: { userId: judgeId, revokedAt: null }, data: { revokedAt: new Date() },
        })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId,
          operation: active === false ? 'DISABLE_JUDGE' : active === true ? 'ENABLE_JUDGE' : passwordHash ? 'RESET_JUDGE_PASSWORD' : 'EDIT_JUDGE', reference: judgeId } })
        return readSetup(db, slug)
      })
      response.json(setupSchema.parse(view))
    })

    router.delete('/judges/:id', async (request, response) => {
      const judgeId = read(z.uuid(), request.params.id)
      const actorId = principalOf(response).account.id
      const view = await transact(async db => {
        const event = await currentCompetition(db, slug)
        assertSetup(event.status)
        const result = await db.judgeAssignment.deleteMany({ where: { competitionId: event.id, judgeId } })
        if (!result.count) throw new HttpError(404, 'JUDGE_NOT_FOUND', 'This judge is unavailable.')
        await db.user.deleteMany({ where: { id: judgeId, role: 'JUDGE', assignments: { none: {} }, auditEvents: { none: {} } } })
        await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'REMOVE_JUDGE', reference: judgeId } })
        return readSetup(db, slug)
      })
      response.json(setupSchema.parse(view))
    })
  },
}
