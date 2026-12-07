import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { resultsSchema } from '@pitchrank/contracts/results'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import { createStorage, type Storage } from '../../storage/client'
import type { Principal } from '../session/service'
import { feature } from './routes'

const config = readConfig({ NODE_ENV: 'test' })
const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const currentEventId = id(0)
const pastEventId = id(9)

function judges(first: number, names: string[]) {
  return names.map((name, index) => ({
    judgeId: id(first + index), seat: index + 1, judge: { displayName: name },
  }))
}

const panel = judges(1, ['Mira', 'Jonah', 'Anika'])
const pastPanel = judges(10, ['Sana', 'Dario', 'Tariq'])

function team(
  number: number, pitchOrder: number, name: string, project: string, points: number[],
  assignments = panel, finalCriterionPoints = points,
) {
  return {
    id: id(number), name, project, pitchOrder,
    ballots: assignments.map(({ judgeId }, index) => ({
      judgeId,
      scores: Array.from({ length: 10 }, (_, criterion) => ({
        points: criterion === 9 ? finalCriterionPoints[index]! : points[index]!,
      })),
    })),
  }
}

function fixture(status: 'SETUP' | 'JUDGING' | 'COMPLETED' = 'COMPLETED') {
  const events = new Map([
    [currentEventId, {
      event: { id: currentEventId, name: 'Demo Finals', status, isCurrent: true },
      panel,
      maxima: Array<number>(10).fill(5),
      teams: [
        team(6, 3, 'Northstar', 'Operations maps', [5, 5, 4]),
        team(5, 2, 'Lumen', 'Heat loss model', [5, 4, 5]),
        team(4, 1, 'Basin', 'Water audit', [4, 4, 4]),
      ],
    }],
    [pastEventId, {
      event: { id: pastEventId, name: 'Spring Finals', status: 'COMPLETED', isCurrent: false },
      panel: pastPanel,
      maxima: [...Array<number>(9).fill(5), 10],
      teams: [team(13, 1, 'Cedar', 'Irrigation planner', [5, 4, 3], pastPanel, [10, 8, 6])],
    }],
  ])
  const db = {
    competition: { findUnique: vi.fn(async ({ where }: { where: { id: string } }) => events.get(where.id)?.event ?? null) },
    judgeAssignment: { findMany: vi.fn(async ({ where }: { where: { competitionId: string } }) => events.get(where.competitionId)?.panel ?? []) },
    criterion: { findMany: vi.fn(async ({ where }: { where: { competitionId: string } }) => (
      events.get(where.competitionId)?.maxima.map(maxPoints => ({ maxPoints })) ?? []
    )) },
    team: { findMany: vi.fn(async ({ where }: { where: { competitionId: string } }) => events.get(where.competitionId)?.teams ?? []) },
  }
  const serializable = vi.fn(async (work: (transaction: typeof db) => Promise<unknown>) => work(db))
  return { db, serializable, storage: { serializable } as unknown as Storage }
}

async function withResults(
  storage: Storage,
  role: Principal['account']['role'] | undefined,
  eventId: string | null,
  check: (response: Response) => Promise<void>,
) {
  const app = createApp({
    config, storage, features: [feature],
    requireSession: role ? (_request, response, next) => {
      response.locals.session = {
        account: { id: id(7), displayName: 'Test account', role },
        sessionId: id(8), csrfToken: 'unused', expiresAt: new Date(),
      } satisfies Principal
      next()
    } : undefined,
  })
  const server = createServer(app)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const { port } = server.address() as AddressInfo
    const path = eventId === null ? '/api/results' : '/api/results/' + eventId
    await check(await fetch('http://127.0.0.1:' + port + path))
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

describe('organizer results route', () => {
  it('returns 409 while the event is in setup', async () => {
    const { db, storage } = fixture('SETUP')
    await withResults(storage, 'ORGANIZER', currentEventId, async response => {
      expect(response.status).toBe(409)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(await response.json()).toEqual({
        error: { code: 'RESULTS_NOT_READY', message: 'Standings are available once judging starts.' },
      })
    })
    expect(db.team.findMany).not.toHaveBeenCalled()
  })

  it.each([id(99), 'invalid-id'])('returns 404 for unavailable event %s', async eventId => {
    const { db, storage } = fixture()
    await withResults(storage, 'ORGANIZER', eventId, async response => {
      expect(response.status).toBe(404)
      expect(await response.json()).toEqual({ error: { code: 'EVENT_NOT_FOUND', message: 'Event not found.' } })
    })
    expect(db.team.findMany).not.toHaveBeenCalled()
  })

  it('no longer serves results without an event id', async () => {
    const { storage, serializable } = fixture()
    await withResults(storage, 'ORGANIZER', null, async response => {
      expect(response.status).toBe(404)
      expect(await response.json()).toMatchObject({ error: { code: 'NOT_FOUND' } })
    })
    expect(serializable).not.toHaveBeenCalled()
  })

  it.each([
    { role: 'JUDGE', status: 403 },
    { role: undefined, status: 401 },
  ] as const)('returns $status for a session with role $role', async ({ role, status }) => {
    const { storage, serializable } = fixture()
    await withResults(storage, role, currentEventId, async response => {
      expect(response.status).toBe(status)
      expect(response.headers.get('cache-control')).toBe('no-store')
      await response.json()
    })
    expect(serializable).not.toHaveBeenCalled()
  })

  it('returns the final dense ranks and complete judge totals in a private response', async () => {
    const { db, storage, serializable } = fixture()
    serializable.mockRejectedValueOnce(Object.assign(new Error('Write conflict'), { code: 'P2034' }))
    await withResults(storage, 'ORGANIZER', currentEventId, async response => {
      expect(response.status).toBe(200)
      expect(response.headers.get('cache-control')).toBe('no-store')
      const body = await response.json()
      const results = resultsSchema.parse(body)
      expect(body).toEqual(results)
      expect(results).toEqual({
        competitionId: currentEventId, name: 'Demo Finals', status: 'COMPLETED', final: true, waiting: [],
        panel: panel.map(({ judgeId, seat, judge }) => ({ id: judgeId, name: judge.displayName, seat })),
        maximumPerJudge: 50,
        maximum: 150,
        teams: [
          {
            id: id(5), name: 'Lumen', project: 'Heat loss model', pitchOrder: 2, rank: 1, tied: true,
            total: 140, average: 46.7, percentage: 140 / 150 * 100,
            judgeTotals: [{ judgeId: id(1), total: 50 }, { judgeId: id(2), total: 40 }, { judgeId: id(3), total: 50 }],
          },
          {
            id: id(6), name: 'Northstar', project: 'Operations maps', pitchOrder: 3, rank: 1, tied: true,
            total: 140, average: 46.7, percentage: 140 / 150 * 100,
            judgeTotals: [{ judgeId: id(1), total: 50 }, { judgeId: id(2), total: 50 }, { judgeId: id(3), total: 40 }],
          },
          {
            id: id(4), name: 'Basin', project: 'Water audit', pitchOrder: 1, rank: 2, tied: false,
            total: 120, average: 40, percentage: 80,
            judgeTotals: panel.map(({ judgeId }) => ({ judgeId, total: 40 })),
          },
        ],
      })
    })
    expect(serializable).toHaveBeenCalledTimes(2)
    expect(db.competition.findUnique).toHaveBeenCalledWith({ where: { id: currentEventId } })
  })

  it('returns the complete seven-judge breakdown and rounded average', async () => {
    const { db, storage } = fixture()
    const names = ['Mira', 'Jonah', 'Anika', 'Inez', 'Omar', 'Tsai', 'Lina']
    const expanded = judges(20, names)
    db.judgeAssignment.findMany.mockResolvedValueOnce(expanded)
    db.team.findMany.mockResolvedValueOnce([team(5, 1, 'Lumen', 'Heat loss model', [5, 5, 4, 4, 4, 4, 3], expanded)])
    await withResults(storage, 'ORGANIZER', currentEventId, async response => {
      expect(response.status).toBe(200)
      const results = resultsSchema.parse(await response.json())
      expect(results.panel.map(judge => judge.name)).toEqual(names)
      expect(results.maximum).toBe(350)
      expect(results.teams[0]).toMatchObject({ rank: 1, total: 290, average: 41.4 })
      expect(results.teams[0]?.judgeTotals).toHaveLength(7)
    })
  })

  it('keeps two completed events separate and uses each event’s rubric maximum', async () => {
    const { db, storage } = fixture()
    await withResults(storage, 'ORGANIZER', pastEventId, async response => {
      expect(response.status).toBe(200)
      const results = resultsSchema.parse(await response.json())
      expect(results).toEqual({
        competitionId: pastEventId, name: 'Spring Finals', status: 'COMPLETED', final: true, waiting: [],
        panel: pastPanel.map(({ judgeId, seat, judge }) => ({ id: judgeId, name: judge.displayName, seat })),
        maximumPerJudge: 55,
        maximum: 165,
        teams: [{
          id: id(13), name: 'Cedar', project: 'Irrigation planner', pitchOrder: 1, rank: 1, tied: false,
          total: 132, average: 44, percentage: 80,
          judgeTotals: [{ judgeId: id(10), total: 55 }, { judgeId: id(11), total: 44 }, { judgeId: id(12), total: 33 }],
        }],
      })
    })
    await withResults(storage, 'ORGANIZER', currentEventId, async response => {
      expect(response.status).toBe(200)
      const results = resultsSchema.parse(await response.json())
      expect(results).toMatchObject({ competitionId: currentEventId, maximumPerJudge: 50, maximum: 150 })
      expect(results.teams.map(({ id, total }) => ({ id, total }))).toEqual([
        { id: id(5), total: 140 }, { id: id(6), total: 140 }, { id: id(4), total: 120 },
      ])
    })
    expect(db.criterion.findMany.mock.calls).toEqual([pastEventId, currentEventId].map(competitionId => [{
      where: { competitionId, active: true }, select: { maxPoints: true },
    }]))
  })
})

const databaseUrl = process.env.PITCHRANK_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('organizer results with PostgreSQL', () => {
  it('includes only complete teams in the ranks and counts only submitted panel ballots', async () => {
    const storage = createStorage(databaseUrl!)
    const judgeIds = [randomUUID(), randomUUID(), randomUUID()]
    const competitionId = randomUUID()
    try {
      await storage.prisma.$transaction(async db => {
        await db.competition.create({ data: { id: competitionId, slug: competitionId, name: 'Results fixture', status: 'JUDGING' } })
        await db.user.createMany({ data: judgeIds.map((id, index) => ({
          id, role: 'JUDGE', displayName: `Judge ${index + 1}`, passwordHash: 'unused',
        })) })
        await db.judgeAssignment.createMany({ data: judgeIds.map((judgeId, index) => ({
          competitionId, judgeId, seat: index + 1,
        })) })
        const criterion = await db.criterion.create({ data: { competitionId, name: 'Clarity', displayOrder: 1 } })
        for (const [pitchOrder, name, submissions] of [
          [1, 'Basin', 1], [2, 'Cedar', 0], [3, 'Lumen', 3], [4, 'Inactive', 0],
        ] as const) {
          const team = await db.team.create({ data: { competitionId, pitchOrder, name, project: name, active: pitchOrder !== 4 } })
          for (const [index, judgeId] of judgeIds.entries()) {
            const submitted = index < submissions
            await db.ballot.create({ data: {
              competitionId, judgeId, teamId: team.id, status: submitted ? 'SUBMITTED' : 'DRAFT',
              submittedAt: submitted ? new Date() : null,
              scores: { create: { criterionId: criterion.id, points: 4 } },
            } })
          }
        }
      })

      await withResults(storage, 'ORGANIZER', competitionId, async response => {
        expect(response.status).toBe(200)
        expect(response.headers.get('cache-control')).toBe('no-store')
        const results = resultsSchema.parse(await response.json())
        expect(results).toMatchObject({
          status: 'JUDGING', final: false,
          teams: [{ name: 'Lumen', rank: 1, total: 12 }],
          waiting: [{ name: 'Basin', pitchOrder: 1, submitted: 1 }, { name: 'Cedar', pitchOrder: 2, submitted: 0 }],
        })
      })
    } finally {
      await storage.prisma.$transaction([
        storage.prisma.ballot.deleteMany({ where: { competitionId } }),
        storage.prisma.competition.deleteMany({ where: { id: competitionId } }),
        storage.prisma.user.deleteMany({ where: { id: { in: judgeIds } } }),
      ]).finally(() => storage.close())
    }
  })
})
