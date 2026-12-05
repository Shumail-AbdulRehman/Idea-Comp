import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { CompetitionStatus, Prisma } from '../../generated/prisma/client'
import type { Storage } from '../../storage/client'
import { requireJudgeAssignment } from '../session/boundary'
import type { Principal } from '../session/service'
import { assertEventNotCompleted, findCurrentEvent, requireCurrentEvent, requireEventById } from './event-scope'
import { feature } from './routes'

const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const eventId = id(1)
const otherEventId = id(2)
const teamId = id(3)
const judgeId = id(4)
const organizerId = id(7)

function principal(accountId: string, role: Principal['account']['role']): Principal {
  return {
    account: { id: accountId, displayName: 'Test account', role },
    sessionId: id(8), csrfToken: 'unused', expiresAt: new Date(),
  }
}

function fixture(status: CompetitionStatus = 'SETUP', criterionActive = true) {
  const event = {
    id: eventId, slug: 'health-tech-sprint', name: 'Health-Tech Sprint', status,
    isCurrent: true, logoUrl: null, currentTeamId: null,
  }
  const criterion = { competitionId: eventId, name: 'Clinical feasibility', active: criterionActive }
  const db = {
    competition: {
      findFirst: vi.fn().mockResolvedValue(event),
      findUnique: vi.fn().mockResolvedValue(event),
      update: vi.fn().mockResolvedValue(event),
    },
    criterion: {
      count: vi.fn(async ({ where }: Prisma.CriterionCountArgs) =>
        Number(where?.active === criterion.active && where.competitionId === criterion.competitionId)),
    },
    judgeAssignment: { findMany: vi.fn().mockResolvedValue(['Mira', 'Jonah', 'Anika'].map((displayName, index) => ({
      judgeId: id(4 + index), seat: index + 1, judge: { displayName },
    }))) },
    team: { findMany: vi.fn().mockResolvedValue([{ id: teamId, name: 'Lumen', project: 'Heat loss model', pitchOrder: 1 }]) },
    ballot: { findMany: vi.fn().mockResolvedValue([]) },
    auditEvent: { create: vi.fn().mockResolvedValue({}) },
  }
  const serializable = async (work: (transaction: typeof db) => Promise<unknown>) => work(db)
  return { db, event, eventStorage: db as unknown as Prisma.TransactionClient, storage: { serializable } as unknown as Storage }
}

async function requestPresentation(storage: Storage, path: string, request?: { method: string; action: string }) {
  const app = createApp({
    config: readConfig({ NODE_ENV: 'test' }), storage, features: [feature],
    requireSession: (_request, response, next) => {
      response.locals.session = principal(organizerId, 'ORGANIZER')
      next()
    },
  })
  const server = createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const { port } = server.address() as AddressInfo
    const response = await fetch(`http://127.0.0.1:${port}/api/organizer/presentation${path}`, request && {
      method: request.method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: request.action }),
    })
    return { status: response.status, body: await response.json() }
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

describe('event resolution', () => {
  it('finds the competition marked current and a competition by UUID', async () => {
    const { db, event, eventStorage } = fixture()
    await expect(requireCurrentEvent(eventStorage)).resolves.toEqual(event)
    expect(db.competition.findFirst).toHaveBeenCalledWith({ where: { isCurrent: true } })

    const otherEvent = { ...event, id: otherEventId, isCurrent: false }
    db.competition.findUnique.mockResolvedValueOnce(otherEvent)
    await expect(requireEventById(eventStorage, otherEventId)).resolves.toEqual(otherEvent)
    expect(db.competition.findUnique).toHaveBeenCalledWith({ where: { id: otherEventId } })
  })

  it('allows an optional current lookup and returns 404 when the current event is required', async () => {
    const { db, eventStorage } = fixture()
    db.competition.findFirst.mockResolvedValue(null)
    await expect(findCurrentEvent(eventStorage)).resolves.toBeNull()
    await expect(requireCurrentEvent(eventStorage)).rejects.toMatchObject({
      status: 404, code: 'COMPETITION_NOT_FOUND', message: 'There is no current event. Create one in Events.',
    })
  })

  it('refuses a malformed event id before querying storage', async () => {
    const { db, eventStorage } = fixture()
    await expect(requireEventById(eventStorage, 'broken-id')).rejects.toMatchObject({ status: 404, code: 'EVENT_NOT_FOUND' })
    expect(db.competition.findUnique).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown event UUID', async () => {
    const { db, eventStorage } = fixture()
    db.competition.findUnique.mockResolvedValueOnce(null)
    await expect(requireEventById(eventStorage, otherEventId)).rejects.toMatchObject({ status: 404, code: 'EVENT_NOT_FOUND' })
    expect(db.competition.findUnique).toHaveBeenCalledWith({ where: { id: otherEventId } })
  })

  it('requires completed events to remain read-only', () => {
    expect(() => assertEventNotCompleted({ status: 'COMPLETED' })).toThrow(expect.objectContaining({
      status: 409, code: 'EVENT_COMPLETED', message: 'This event is completed and read-only.',
    }))
    expect(() => assertEventNotCompleted({ status: 'SETUP' })).not.toThrow()
  })
})

describe('current event control room', () => {
  it('uses the resolved current event without a second lookup', async () => {
    const { db, event, storage } = fixture()
    const { status, body } = await requestPresentation(storage, '')
    expect(status).toBe(200)
    expect(body).toMatchObject({ competitionId: event.id, name: event.name })
    expect(db.competition.findFirst).toHaveBeenCalledExactlyOnceWith({ where: { isCurrent: true } })
    expect(db.competition.findUnique).not.toHaveBeenCalled()
  })

  it('updates the presenter for the current event', async () => {
    const { db, storage } = fixture('JUDGING')
    const { status, body } = await requestPresentation(storage, '/presenter', { method: 'PATCH', action: 'next' })
    expect(status).toBe(200)
    expect(body).toMatchObject({ competitionId: eventId, currentTeamId: teamId })
    expect(db.competition.update).toHaveBeenCalledWith({ where: { id: eventId }, data: { currentTeamId: teamId } })
  })

  it('starts judging with three active judges, one active team and a custom criterion', async () => {
    const { db, storage } = fixture()
    const { status, body } = await requestPresentation(storage, '/lifecycle', { method: 'POST', action: 'start' })
    expect(status).toBe(200)
    expect(body).toMatchObject({ competitionId: eventId, status: 'JUDGING', required: 3 })
    expect(db.criterion.count).toHaveBeenCalledWith({ where: { competitionId: eventId, active: true } })
    expect(db.competition.update).toHaveBeenCalledWith({
      where: { id: eventId }, data: { status: 'JUDGING', startedAt: expect.any(Date), completedAt: null },
    })
    expect(db.auditEvent.create).toHaveBeenCalledWith({ data: { competitionId: eventId, actorId: organizerId, operation: 'START_JUDGING' } })
  })

  it('refuses to start judging with zero active criteria', async () => {
    const { db, storage } = fixture('SETUP', false)
    const { status, body } = await requestPresentation(storage, '/lifecycle', { method: 'POST', action: 'start' })
    expect(status).toBe(409)
    expect(body).toMatchObject({ error: {
      code: 'SETUP_INCOMPLETE', message: 'Add three judges, at least one active team and at least one criterion.',
    } })
    expect(db.competition.update).not.toHaveBeenCalled()
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })
})

function assignmentFixture() {
  const judgeAssignment = { findUnique: vi.fn().mockResolvedValue(null), findFirst: vi.fn().mockResolvedValue(null) }
  return { judgeAssignment, storage: { judgeAssignment } as unknown as Pick<Storage['prisma'], 'judgeAssignment'> }
}

describe('judge assignment guard', () => {
  const judge = principal(judgeId, 'JUDGE')

  it('allows an active judge assigned to the current event', async () => {
    const { judgeAssignment, storage } = assignmentFixture()
    const assignment = { competitionId: eventId, judgeId, seat: 1, judge: { active: true } }
    judgeAssignment.findUnique.mockResolvedValueOnce(assignment)
    await expect(requireJudgeAssignment(judge, storage, eventId)).resolves.toEqual(assignment)
    expect(judgeAssignment.findUnique).toHaveBeenCalledWith(expect.objectContaining({
      where: { competitionId_judgeId: { competitionId: eventId, judgeId } },
    }))
    expect(judgeAssignment.findFirst).not.toHaveBeenCalled()
  })

  it.each([
    ['COMPLETED', 'RIXON 26', 'RIXON 26 has ended. Thank you for judging.'],
    ['SETUP', 'Health-Tech Sprint', "Health-Tech Sprint hasn't opened yet."],
  ] as const)('refuses a judge assigned only to a %s event', async (status, name, message) => {
    const { judgeAssignment, storage } = assignmentFixture()
    judgeAssignment.findFirst.mockResolvedValueOnce({ competition: { name, status } })
    await expect(requireJudgeAssignment(judge, storage, eventId)).rejects.toMatchObject({
      status: 403, code: 'EVENT_NOT_CURRENT', message,
    })
    expect(judgeAssignment.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: { judgeId, competitionId: { not: eventId }, judge: { active: true } },
    }))
  })

  it('keeps NOT_ASSIGNED for a judge with no assignment anywhere', async () => {
    const { storage } = assignmentFixture()
    await expect(requireJudgeAssignment(judge, storage, eventId)).rejects.toMatchObject({ status: 403, code: 'NOT_ASSIGNED' })
  })

  it('keeps NOT_ASSIGNED for a paused judge', async () => {
    const { judgeAssignment, storage } = assignmentFixture()
    judgeAssignment.findUnique.mockResolvedValueOnce({ judge: { active: false } })
    await expect(requireJudgeAssignment(judge, storage, eventId)).rejects.toMatchObject({ status: 403, code: 'NOT_ASSIGNED' })
    expect(judgeAssignment.findFirst).not.toHaveBeenCalled()
  })
})
