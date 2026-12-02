import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { resultsSchema } from '@pitchrank/contracts/results'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { Storage } from '../../storage/client'
import type { Principal } from '../session/service'
import { feature } from './routes'

const config = readConfig({ NODE_ENV: 'test', COMPETITION_SLUG: 'demo-finals' })
const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const panel = ['Mira', 'Jonah', 'Anika'].map((name, index) => ({
  judgeId: id(index + 1), seat: index + 1, judge: { displayName: name },
}))

function team(number: number, pitchOrder: number, name: string, project: string, points: number[]) {
  return {
    id: id(number), name, project, pitchOrder,
    ballots: panel.map(({ judgeId }, index) => ({
      judgeId, scores: Array.from({ length: 10 }, () => ({ points: points[index]! })),
    })),
  }
}

function fixture(status: 'SETUP' | 'JUDGING' | 'COMPLETED' = 'COMPLETED') {
  const db = {
    competition: { findUnique: vi.fn(async () => ({ id: id(0), name: 'Demo Finals', status })) },
    judgeAssignment: { findMany: vi.fn(async () => panel) },
    criterion: { count: vi.fn(async () => 10) },
    team: { findMany: vi.fn(async () => [
      team(6, 3, 'Northstar', 'Operations maps', [5, 5, 4]),
      team(5, 2, 'Lumen', 'Heat loss model', [5, 4, 5]),
      team(4, 1, 'Basin', 'Water audit', [4, 4, 4]),
    ]) },
  }
  const serializable = vi.fn(async (work: (transaction: typeof db) => Promise<unknown>) => work(db))
  return { db, serializable, storage: { serializable } as unknown as Storage }
}

async function withResults(
  storage: Storage,
  role: Principal['account']['role'] | undefined,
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
    await check(await fetch('http://127.0.0.1:' + port + '/api/results'))
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

describe('organizer results route', () => {
  it.each(['SETUP', 'JUDGING'] as const)('returns 409 while the event is %s', async status => {
    const { db, storage } = fixture(status)
    await withResults(storage, 'ORGANIZER', async response => {
      expect(response.status).toBe(409)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(await response.json()).toEqual({
        error: { code: 'RESULTS_NOT_READY', message: 'Final results are available once judging closes.' },
      })
    })
    expect(db.team.findMany).not.toHaveBeenCalled()
  })

  it.each([
    { role: 'JUDGE', status: 403 },
    { role: undefined, status: 401 },
  ] as const)('returns $status for a session with role $role', async ({ role, status }) => {
    const { storage, serializable } = fixture()
    await withResults(storage, role, async response => {
      expect(response.status).toBe(status)
      expect(response.headers.get('cache-control')).toBe('no-store')
      await response.json()
    })
    expect(serializable).not.toHaveBeenCalled()
  })

  it('returns the final dense ranks and complete judge totals in a private response', async () => {
    const { db, storage, serializable } = fixture()
    serializable.mockRejectedValueOnce(Object.assign(new Error('Write conflict'), { code: 'P2034' }))
    await withResults(storage, 'ORGANIZER', async response => {
      expect(response.status).toBe(200)
      expect(response.headers.get('cache-control')).toBe('no-store')
      const body = await response.json()
      const results = resultsSchema.parse(body)
      expect(body).toEqual(results)
      expect(results).toEqual({
        competitionId: id(0), name: 'Demo Finals', status: 'COMPLETED',
        panel: panel.map(({ judgeId, seat, judge }) => ({ id: judgeId, name: judge.displayName, seat })),
        maximumPerJudge: 50,
        maximum: 150,
        teams: [
          {
            id: id(5), name: 'Lumen', project: 'Heat loss model', pitchOrder: 2, rank: 1, tied: true,
            total: 140, percentage: 140 / 150 * 100,
            judgeTotals: [{ judgeId: id(1), total: 50 }, { judgeId: id(2), total: 40 }, { judgeId: id(3), total: 50 }],
          },
          {
            id: id(6), name: 'Northstar', project: 'Operations maps', pitchOrder: 3, rank: 1, tied: true,
            total: 140, percentage: 140 / 150 * 100,
            judgeTotals: [{ judgeId: id(1), total: 50 }, { judgeId: id(2), total: 50 }, { judgeId: id(3), total: 40 }],
          },
          {
            id: id(4), name: 'Basin', project: 'Water audit', pitchOrder: 1, rank: 2, tied: false,
            total: 120, percentage: 80,
            judgeTotals: panel.map(({ judgeId }) => ({ judgeId, total: 40 })),
          },
        ],
      })
    })
    expect(serializable).toHaveBeenCalledTimes(2)
    expect(db.competition.findUnique).toHaveBeenCalledWith({ where: { slug: 'demo-finals' } })
  })
})
