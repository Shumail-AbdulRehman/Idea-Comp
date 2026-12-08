import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { eventsListSchema, eventSummarySchema } from '@pitchrank/contracts/events'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { Competition, Criterion, Prisma } from '../../generated/prisma/client'
import type { Storage } from '../../storage/client'
import type { Principal } from '../session/service'
import { feature } from './routes'
import { createEvent } from './service'

const config = readConfig({ NODE_ENV: 'test' })
const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const organizerId = id(10)
const judgeIds = [id(20), id(21), id(22)]

function event(number: number, changes: Partial<Competition> = {}): Competition {
  return {
    id: id(number), name: 'Event ' + number, slug: 'event-' + number, edition: null, logoUrl: null, tracks: [],
    status: 'SETUP', isDemo: false, isCurrent: false, currentTeamId: null,
    createdAt: new Date(Date.UTC(2026, 11, number)), startedAt: null, completedAt: null,
    ...changes,
  }
}

function criterion(competitionId: string, displayOrder: number, maxPoints: number, active = true): Omit<Criterion, 'id'> {
  return { competitionId, displayOrder, maxPoints, active, name: 'Criterion ' + displayOrder, description: 'Description ' + displayOrder }
}

function team(competitionId: string, pitchOrder: number, name: string, submissions: number[][], active = true) {
  return {
    competitionId, id: id(30 + pitchOrder), pitchOrder, name, active,
    ballots: submissions.map((points, index) => ({
      judgeId: judgeIds[index]!, scores: points.map(points => ({ points })),
    })),
  }
}

function fixture(
  events: Competition[] = [],
  criteria: Omit<Criterion, 'id'>[] = [],
  teams: ReturnType<typeof team>[] = [],
  assignments: { competitionId: string; judgeId: string; judge: { active: boolean } }[] = [],
) {
  const db = {
    competition: {
      findFirst: vi.fn(async () => events.find(row => row.isCurrent) ?? null),
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => events.find(row => row.id === where.id) ?? null),
      findMany: vi.fn(async ({ where }: { where: { isDemo?: boolean; OR?: [{ slug: string }, { slug: { startsWith: string } }] } }) => {
        if (where.OR) {
          const [exact, prefix] = where.OR
          return events.filter(row => row.slug === exact.slug || row.slug.startsWith(prefix.slug.startsWith))
        }
        return events.filter(row => row.isDemo === where.isDemo).sort((a, b) =>
          Number(b.isCurrent) - Number(a.isCurrent) || b.createdAt.getTime() - a.createdAt.getTime())
      }),
      create: vi.fn(async ({ data }: { data: Partial<Competition> }) => {
        const created = event(90 + events.length, data)
        events.push(created)
        return created
      }),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: { isCurrent: boolean } }) => {
        const row = events.find(row => row.id === where.id)!
        if (data.isCurrent && events.some(other => other.id !== row.id && other.isCurrent)) {
          throw new Error('Clear the previous current flag first.')
        }
        Object.assign(row, data)
        return row
      }),
    },
    criterion: {
      findMany: vi.fn(async ({ where }: { where: { competitionId: string | { in: string[] }; active: boolean } }) => {
        const ids = typeof where.competitionId === 'string' ? [where.competitionId] : where.competitionId.in
        return criteria.filter(row => ids.includes(row.competitionId) && row.active === where.active)
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map(({ competitionId, name, description, displayOrder, maxPoints }) =>
            typeof where.competitionId === 'string' ? { name, description, displayOrder, maxPoints } : { competitionId, maxPoints })
      }),
      createMany: vi.fn(async ({ data }: { data: Omit<Criterion, 'id' | 'active'>[] }) => {
        criteria.push(...data.map(row => ({ ...row, active: true })))
      }),
    },
    team: { findMany: vi.fn(async ({ where }: { where: { competitionId: { in: string[] } } }) =>
      teams.filter(row => where.competitionId.in.includes(row.competitionId))) },
    judgeAssignment: { findMany: vi.fn(async ({ where }: { where: { competitionId: { in: string[] } } }) =>
      assignments.filter(row => where.competitionId.in.includes(row.competitionId))) },
    auditEvent: { create: vi.fn().mockResolvedValue({}) },
  }
  const serializable = vi.fn(async (work: (transaction: typeof db) => Promise<unknown>) => work(db))
  return { db, transaction: db as unknown as Prisma.TransactionClient, serializable, storage: { serializable } as unknown as Storage }
}

type RequestEvents = (path?: string, body?: object) => Promise<{ status: number; body: unknown; cacheControl: string | null }>

async function withEvents(
  storage: Storage,
  check: (request: RequestEvents) => Promise<void>,
  role: Principal['account']['role'] | null = 'ORGANIZER',
) {
  const app = createApp({
    config, features: [feature], storage,
    requireSession: role ? (_request, response, next) => {
      response.locals.session = {
        account: { id: organizerId, displayName: 'Test account', role },
        sessionId: id(11), csrfToken: 'unused', expiresAt: new Date(),
      } satisfies Principal
      next()
    } : undefined,
  })
  const server = createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const { port } = server.address() as AddressInfo
    await check(async (path = '', body) => {
      const response = await fetch(`http://127.0.0.1:${port}/api/organizer/events${path}`, body && {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      })
      return { status: response.status, body: await response.json(), cacheControl: response.headers.get('cache-control') }
    })
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

const startEmpty = { name: 'Demo Day', criteriaSource: { type: 'none' as const } }

describe('organizer events API', () => {
  it('lists real events current first with active team counts, ballot totals and the highest active criterion', async () => {
    const current = event(1, { status: 'JUDGING', isCurrent: true })
    const past = event(2, { status: 'COMPLETED', completedAt: new Date('2026-12-03T00:00:00.000Z') })
    const setup = event(3)
    const demo = event(4, { isDemo: true })
    const criteria = [criterion(current.id, 1, 3), criterion(current.id, 2, 8), criterion(current.id, 3, 10, false),
      criterion(past.id, 1, 8)]
    const teams = [
      team(current.id, 1, 'Lumen', [[3, 8], [2, 7], [1, 4]]),
      team(current.id, 2, 'Basin', [[2, 3]]),
      team(current.id, 3, 'Kiln', [[3, 8]], false),
      team(past.id, 2, 'Later pitch', [[8], [7], [5]]),
      team(past.id, 1, 'Earlier pitch', [[7], [7], [6]]),
      team(past.id, 3, 'Inactive winner', [[8], [8], [8]], false),
      team(setup.id, 1, 'First team', []),
    ]
    const assignments = [current, past, setup].flatMap(row => judgeIds.map((judgeId, index) => ({
      competitionId: row.id, judgeId, judge: { active: index !== 2 },
    })))
    const { db, storage } = fixture([setup, past, demo, current], criteria, teams, assignments)

    await withEvents(storage, async request => {
      const response = await request()
      expect(response.status).toBe(200)
      expect(response.cacheControl).toBe('no-store')
      const summaries = eventsListSchema.parse(response.body)
      expect(summaries.map(summary => summary.id)).toEqual([current.id, setup.id, past.id])
      expect(summaries[0]).toMatchObject({
        teamCount: 3, activeTeamCount: 2, judgeCount: 3, activeCriterionCount: 2,
        highestCriterionPoints: 8, submittedBallots: 4, requiredBallots: 6, winnerTeamName: null,
      })
      expect(summaries[1]).toMatchObject({
        teamCount: 1, activeTeamCount: 1, judgeCount: 3, requiredBallots: 3, highestCriterionPoints: null,
      })
      expect(summaries[2]).toMatchObject({ winnerTeamName: 'Earlier pitch', completedAt: past.completedAt!.toISOString() })

      const detail = await request('/' + past.id)
      expect(detail).toEqual({ status: 200, cacheControl: 'no-store', body: summaries[2] })
    })
    expect(db.competition.findMany).toHaveBeenCalledWith({
      where: { isDemo: false }, orderBy: [{ isCurrent: 'desc' }, { createdAt: 'desc' }, { id: 'asc' }],
    })
    expect(db.team.findMany).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.objectContaining({
        ballots: {
          where: { status: 'SUBMITTED', team: { active: true } },
          select: { judgeId: true, scores: { where: { competitionId: { in: [past.id] }, criterion: { active: true } }, select: { points: true } } },
        },
      }),
    }))
  })

  it.each([
    ['JUDGE', 403, 'FORBIDDEN'],
    [null, 401, 'UNAUTHENTICATED'],
  ] as const)('protects all event methods with a %s session', async (role, status, code) => {
    const { storage, serializable } = fixture()
    await withEvents(storage, async request => {
      for (const response of [await request(), await request('/' + id(1)), await request('', startEmpty), await request('/' + id(1) + '/current', {})]) {
        expect(response).toMatchObject({ status, cacheControl: 'no-store', body: { error: { code } } })
      }
    }, role)
    expect(serializable).not.toHaveBeenCalled()
  })

  it.each(['invalid-id', id(2), id(4)])('returns 404 for an unavailable event %s', async eventId => {
    const { storage } = fixture([event(4, { isDemo: true })])
    await withEvents(storage, async request => {
      expect(await request('/' + eventId)).toMatchObject({ status: 404, body: { error: { code: 'EVENT_NOT_FOUND' } } })
    })
  })

  it('copies four active criteria in order with their maxima and creates neither teams nor judges', async () => {
    const source = event(1, { isCurrent: true, status: 'COMPLETED' })
    const criteria = [criterion(source.id, 3, 6), criterion(source.id, 1, 2), criterion(source.id, 2, 5, false),
      criterion(source.id, 4, 8), criterion(source.id, 5, 10)]
    const { db, storage } = fixture([source], criteria, [team(source.id, 1, 'Lumen', [])],
      [{ competitionId: source.id, judgeId: judgeIds[0]!, judge: { active: true } }])
    await withEvents(storage, async request => {
      const response = await request('', { name: ' Coast Demo ', edition: ' Spring ', criteriaSource: { type: 'copy', eventId: source.id } })
      expect(response).toMatchObject({ status: 201, cacheControl: 'no-store' })
      const summary = eventSummarySchema.parse(response.body)
      expect(summary).toMatchObject({
        name: 'Coast Demo', edition: 'Spring', status: 'SETUP', isCurrent: false, teamCount: 0, judgeCount: 0,
        activeCriterionCount: 4, highestCriterionPoints: 10, requiredBallots: 0, submittedBallots: 0,
      })
      expect(db.criterion.createMany).toHaveBeenCalledWith({
        data: [1, 3, 4, 5].map((order, index) => {
          const { competitionId, name, description, displayOrder, maxPoints } = criterion(summary.id, order, [2, 6, 8, 10][index]!)
          return { competitionId, name, description, displayOrder, maxPoints }
        }),
      })
      expect(db.auditEvent.create).toHaveBeenCalledWith({
        data: { competitionId: summary.id, actorId: organizerId, operation: 'CREATE_EVENT', reference: summary.id },
      })
    })
  })

  it('creates the first event as current with an empty rubric and suffixes duplicate slugs', async () => {
    const events: Competition[] = []
    const { db, storage } = fixture(events)
    await withEvents(storage, async request => {
      expect(await request()).toMatchObject({ status: 200, body: [] })
      const first = await request('', startEmpty)
      expect(first).toMatchObject({
        status: 201, body: { status: 'SETUP', edition: null, tracks: [], isCurrent: true, activeCriterionCount: 0, highestCriterionPoints: null },
      })
      const second = await request('', startEmpty)
      expect(second).toMatchObject({ status: 201, body: { isCurrent: false, activeCriterionCount: 0 } })
      expect(await request('', startEmpty)).toMatchObject({ status: 201, body: { isCurrent: false } })
    })
    expect(events.map(row => row.slug)).toEqual(['demo-day', 'demo-day-2', 'demo-day-3'])
    expect(db.criterion.createMany).not.toHaveBeenCalled()
  })

  it('creates an event with ordered tracks and returns them on later reads', async () => {
    const { db, storage } = fixture()
    await withEvents(storage, async request => {
      const response = await request('', { ...startEmpty, tracks: [' Software ', 'Hardware'] })
      const tracks = ['Software', 'Hardware']
      expect(response).toMatchObject({ status: 201, body: { tracks } })
      const { id } = eventSummarySchema.parse(response.body)
      expect(db.competition.create).toHaveBeenCalledWith({ data: expect.objectContaining({ id, tracks }) })
      expect(await request('/' + id)).toMatchObject({ status: 200, body: { id, tracks } })
      expect(await request()).toMatchObject({ status: 200, body: [{ id, tracks }] })
    })
  })

  it('validates create input and resolves the copy source before writing', async () => {
    const { db, storage, serializable } = fixture()
    await withEvents(storage, async request => {
      expect(await request('', { ...startEmpty, isCurrent: true })).toMatchObject({
        status: 400, body: { error: { code: 'INVALID_EVENT_INPUT' } },
      })
      expect(serializable).not.toHaveBeenCalled()
      expect(await request('', { ...startEmpty, criteriaSource: { type: 'copy', eventId: id(1) } })).toMatchObject({
        status: 404, body: { error: { code: 'EVENT_NOT_FOUND' } },
      })
    })
    expect(db.competition.create).not.toHaveBeenCalled()
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })

  it('can create a first event with a supplied bootstrap rubric inside the caller’s transaction', async () => {
    const { db, transaction } = fixture()
    const rubric = [{ name: 'Usefulness', description: null, displayOrder: 1, maxPoints: 5 }]
    const created = await createEvent(transaction, organizerId, { ...startEmpty, name: 'RIXON 26' }, rubric)
    expect(created).toMatchObject({ slug: 'rixon-26', isCurrent: true })
    expect(db.criterion.createMany).toHaveBeenCalledWith({ data: [{ competitionId: created.id, ...rubric[0] }] })
  })

  it('retries a concurrent create against the winning slug and current flag', async () => {
    const events: Competition[] = []
    const { db, storage, serializable } = fixture(events)
    db.competition.create.mockImplementationOnce(async () => {
      events.push(event(1, { name: 'Demo Day', slug: 'demo-day', isCurrent: true }))
      throw Object.assign(new Error('Unique violation'), { code: 'P2002' })
    })
    await withEvents(storage, async request => {
      expect(await request('', startEmpty)).toMatchObject({ status: 201, body: { isCurrent: false } })
    })
    expect(serializable).toHaveBeenCalledTimes(2)
    expect(events.map(row => [row.slug, row.isCurrent])).toEqual([['demo-day', true], ['demo-day-2', false]])
    expect(db.auditEvent.create).toHaveBeenCalledTimes(1)
  })

  it('makes the Setup target current when the current event is completed', async () => {
    const current = event(1, { isCurrent: true, status: 'COMPLETED' })
    const target = event(2)
    const { db, storage, serializable } = fixture([current, target])
    await withEvents(storage, async request => {
      const response = await request('/' + target.id + '/current', {})
      expect(response).toMatchObject({ status: 200, cacheControl: 'no-store', body: { id: target.id, isCurrent: true } })
    })
    expect(serializable).toHaveBeenCalledTimes(1)
    expect(db.competition.update.mock.calls).toEqual([
      [{ where: { id: current.id }, data: { isCurrent: false } }],
      [{ where: { id: target.id }, data: { isCurrent: true } }],
    ])
    expect([current, target].filter(row => row.isCurrent)).toEqual([target])
    expect(db.auditEvent.create).toHaveBeenCalledWith({
      data: { competitionId: target.id, actorId: organizerId, operation: 'MAKE_CURRENT', reference: target.id },
    })
  })

  it.each([
    ['JUDGING', 'SETUP', 'CURRENT_EVENT_JUDGING', 'Close judging in RIXON 26 first.'],
    ['SETUP', 'COMPLETED', 'EVENT_NOT_IN_SETUP', 'Only events in Setup can become current.'],
  ] as const)('leaves the current flag alone when switching from %s to %s fails', async (currentStatus, targetStatus, code, message) => {
    const current = event(1, { name: 'RIXON 26', isCurrent: true, status: currentStatus })
    const target = event(2, { status: targetStatus })
    const { db, storage } = fixture([current, target])
    await withEvents(storage, async request => {
      expect(await request('/' + target.id + '/current', {})).toMatchObject({
        status: 409, body: { error: { code, message } },
      })
    })
    expect([current, target].filter(row => row.isCurrent)).toEqual([current])
    expect(db.competition.update).not.toHaveBeenCalled()
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })
})
