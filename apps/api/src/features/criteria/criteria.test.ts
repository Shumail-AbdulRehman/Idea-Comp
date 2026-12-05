import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { criteriaViewSchema, type Criterion } from '@pitchrank/contracts/criteria'
import type { CompetitionStatus } from '@pitchrank/contracts/dashboard'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { Storage } from '../../storage/client'
import type { Principal } from '../session/service'
import { feature } from './routes'

const config = readConfig({ NODE_ENV: 'test' })
const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const eventId = id(1)
const otherEventId = id(2)
const actorId = id(3)
const first = id(4)
const second = id(5)
const legacy = id(6)
const foreign = id(7)
const added = id(8)
const legacyLast = id(9)
const path = '/api/organizer/criteria/' + eventId
const lockedMessage = 'Points are locked while judging is open so submitted ballots stay valid.'

type StoredCriterion = Criterion & { competitionId: string; active: boolean }

function fixture(status: CompetitionStatus = 'SETUP') {
  const defaultFields = { competitionId: eventId, maxPoints: 5, description: null, active: true }
  const rows: StoredCriterion[] = [
    { ...defaultFields, id: second, name: 'Traction', displayOrder: 3, maxPoints: 7 },
    { ...defaultFields, id: legacy, name: 'Legacy', displayOrder: 2, active: false },
    { ...defaultFields, id: first, name: 'Market', displayOrder: 1, description: 'Customer evidence' },
    { ...defaultFields, id: legacyLast, name: 'Old rubric', displayOrder: 4, active: false },
    { ...defaultFields, id: foreign, name: 'Feasibility', displayOrder: 1, competitionId: otherEventId },
  ]
  function matches(row: StoredCriterion, where: Partial<StoredCriterion>) {
    return Object.entries(where).every(([field, value]) => row[field as keyof StoredCriterion] === value)
  }
  function selectRows(where: Partial<StoredCriterion>, order: 'asc' | 'desc') {
    return rows.filter(row => matches(row, where)).toSorted((a, b) => (
      order === 'asc' ? a.displayOrder - b.displayOrder : b.displayOrder - a.displayOrder
    )).map(row => ({ ...row }))
  }
  function checkPosition(row: StoredCriterion) {
    if (row.displayOrder < 1 || rows.some(other => (
      other.id !== row.id && other.competitionId === row.competitionId && other.displayOrder === row.displayOrder
    ))) throw new Error('Criterion position constraint violated')
  }

  const db = {
    competition: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) => {
        if (where.id === eventId) return { id: eventId, status, isCurrent: false }
        if (where.id === otherEventId) return { id: otherEventId, status: 'SETUP', isCurrent: true }
        return null
      }),
    },
    criterion: {
      findMany: vi.fn(async ({ where, orderBy }: { where: Partial<StoredCriterion>; orderBy: { displayOrder: 'asc' | 'desc' } }) => (
        selectRows(where, orderBy.displayOrder)
      )),
      findFirst: vi.fn(async ({ where, orderBy }: { where: Partial<StoredCriterion>; orderBy: { displayOrder: 'asc' | 'desc' } }) => (
        selectRows(where, orderBy.displayOrder)[0] ?? null
      )),
      create: vi.fn(async ({ data }: { data: Omit<StoredCriterion, 'id' | 'active' | 'description'> & { description?: string | null } }) => {
        const row = { description: null, active: true, ...data, id: added }
        checkPosition(row)
        rows.push(row)
        return { id: row.id }
      }),
      update: vi.fn(async ({ where, data }: { where: Partial<StoredCriterion>; data: { displayOrder: number } }) => {
        const row = rows.find(candidate => matches(candidate, where))
        if (!row) throw new Error('Criterion not found')
        checkPosition({ ...row, ...data })
        Object.assign(row, data)
      }),
      updateMany: vi.fn(async ({ where, data }: { where: Partial<StoredCriterion>; data: Partial<Criterion> }) => {
        const row = rows.find(candidate => matches(candidate, where))
        if (row) Object.assign(row, data)
        return { count: row ? 1 : 0 }
      }),
      deleteMany: vi.fn(async ({ where }: { where: Partial<StoredCriterion> }) => {
        const index = rows.findIndex(candidate => matches(candidate, where))
        if (index < 0) return { count: 0 }
        rows.splice(index, 1)
        return { count: 1 }
      }),
    },
    auditEvent: { create: vi.fn() },
  }
  const serializable = vi.fn(async (work: (transaction: typeof db) => Promise<unknown>) => work(db))
  return { db, rows, serializable, storage: { serializable } as unknown as Storage }
}

type Send = (method: string, path: string, body?: unknown) => Promise<Response>

async function withApi(storage: Storage, role: Principal['account']['role'], check: (send: Send) => Promise<void>) {
  const app = createApp({
    config, storage, features: [feature],
    requireSession: (_request, response, next) => {
      response.locals.session = {
        account: { id: actorId, displayName: 'Test account', role },
        sessionId: id(20), csrfToken: 'unused', expiresAt: new Date(),
      } satisfies Principal
      next()
    },
  })
  const server = createServer(app)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const { port } = server.address() as AddressInfo
    await check((method, path, body) => fetch('http://127.0.0.1:' + port + path, {
      method,
      ...(body === undefined ? {} : {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    }))
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

async function view(response: Response, status = 200) {
  expect(response.status).toBe(status)
  expect(response.headers.get('cache-control')).toBe('no-store')
  const body: unknown = await response.json()
  const parsed = criteriaViewSchema.parse(body)
  expect(body).toEqual(parsed)
  return parsed
}

describe('organizer criteria routes', () => {
  it.each([
    { status: 'SETUP', editable: 'full' },
    { status: 'JUDGING', editable: 'wording' },
    { status: 'COMPLETED', editable: 'none' },
  ] as const)('reads a non-current event in $status with edit mode $editable', async ({ status, editable }) => {
    const { storage } = fixture(status)
    await withApi(storage, 'ORGANIZER', async send => {
      const result = await view(await send('GET', path))
      expect(result).toMatchObject({ eventId, status, editable, maximumPerJudge: 12 })
      expect(result.criteria.map(criterion => criterion.id)).toEqual([first, second])
    })
  })

  it('adds, edits, reorders and deletes in Setup, returning the new order and total each time', async () => {
    const { db, rows, serializable, storage } = fixture()
    const inactive = rows.filter(criterion => !criterion.active).map(criterion => ({ ...criterion }))
    serializable.mockRejectedValueOnce(Object.assign(new Error('Write conflict'), { code: 'P2034' }))
    await withApi(storage, 'ORGANIZER', async send => {
      const created = await view(await send('POST', path, { name: ' Team ', maxPoints: 3 }), 201)
      expect(created.criteria.map(criterion => criterion.id)).toEqual([first, second, added])
      expect(created.criteria.at(-1)).toEqual({ id: added, name: 'Team', description: null, displayOrder: 5, maxPoints: 3 })
      expect(created.maximumPerJudge).toBe(15)

      const edited = await view(await send('PATCH', path + '/' + first, {
        name: 'Market fit', description: null, maxPoints: 10,
      }))
      expect(edited.criteria.map(criterion => criterion.id)).toEqual([first, second, added])
      expect(edited.criteria[0]).toMatchObject({ name: 'Market fit', description: null, maxPoints: 10 })
      expect(edited.maximumPerJudge).toBe(20)

      const reordered = await view(await send('PUT', path + '/order', { criterionIds: [added, first, second] }))
      expect(reordered.criteria.map(({ id, displayOrder }) => [id, displayOrder])).toEqual([[added, 1], [first, 3], [second, 5]])
      expect(reordered.maximumPerJudge).toBe(20)
      expect(rows.filter(criterion => !criterion.active)).toEqual(inactive)

      const deleted = await view(await send('DELETE', path + '/' + first))
      expect(deleted.criteria.map(criterion => criterion.id)).toEqual([added, second])
      expect(deleted.maximumPerJudge).toBe(10)
      expect(rows.some(criterion => criterion.id === first)).toBe(false)
      expect(rows.find(criterion => criterion.id === foreign)).toMatchObject({ displayOrder: 1, maxPoints: 5 })
    })
    expect(serializable).toHaveBeenCalledTimes(5)
    expect(db.auditEvent.create.mock.calls).toEqual([
      [{ data: { competitionId: eventId, actorId, operation: 'ADD_CRITERION', reference: added } }],
      [{ data: { competitionId: eventId, actorId, operation: 'EDIT_CRITERION', reference: first } }],
      [{ data: { competitionId: eventId, actorId, operation: 'REORDER_CRITERIA', reference: eventId } }],
      [{ data: { competitionId: eventId, actorId, operation: 'REMOVE_CRITERION', reference: first } }],
    ])
  })

  it('allows wording changes while judging', async () => {
    const { db, storage } = fixture('JUDGING')
    await withApi(storage, 'ORGANIZER', async send => {
      const result = await view(await send('PATCH', path + '/' + first, { name: 'Market fit', description: 'Buyer interviews' }))
      expect(result).toMatchObject({ editable: 'wording', maximumPerJudge: 12 })
      expect(result.criteria[0]).toMatchObject({ id: first, name: 'Market fit', description: 'Buyer interviews', maxPoints: 5 })
    })
    expect(db.auditEvent.create).toHaveBeenCalledOnce()
  })

  const writes = [
    { method: 'POST', url: path, body: { name: 'Team', maxPoints: 3 } },
    { method: 'PATCH', url: path + '/' + first, body: { maxPoints: 10 } },
    { method: 'PUT', url: path + '/order', body: { criterionIds: [second, first] } },
    { method: 'DELETE', url: path + '/' + first, body: undefined },
  ]

  it.each(writes)('locks $method structural writes during judging', async ({ method, url, body }) => {
    const { db, storage } = fixture('JUDGING')
    await withApi(storage, 'ORGANIZER', async send => {
      const response = await send(method, url, body)
      expect(response.status).toBe(409)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(await response.json()).toEqual({ error: { code: 'CRITERIA_LOCKED', message: lockedMessage } })
    })
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })

  it.each([...writes, { method: 'PATCH', url: path + '/' + first, body: { name: 'Market fit' } }])(
    'rejects completed-event $method writes with body $body',
    async ({ method, url, body }) => {
      const { db, storage } = fixture('COMPLETED')
      await withApi(storage, 'ORGANIZER', async send => {
        const response = await send(method, url, body)
        expect(response.status).toBe(409)
        expect(await response.json()).toMatchObject({ error: { code: 'EVENT_COMPLETED' } })
      })
      expect(db.auditEvent.create).not.toHaveBeenCalled()
    },
  )

  it.each([
    { reason: 'missing', criterionIds: [first] },
    { reason: 'from another event', criterionIds: [first, foreign] },
    { reason: 'inactive', criterionIds: [first, legacy] },
    { reason: 'duplicated', criterionIds: [first, first] },
  ])('rejects a reorder when an active id is replaced or $reason', async ({ criterionIds }) => {
    const { db, storage } = fixture()
    await withApi(storage, 'ORGANIZER', async send => {
      const response = await send('PUT', path + '/order', { criterionIds })
      expect(response.status).toBe(400)
      await response.json()
    })
    expect(db.criterion.update).not.toHaveBeenCalled()
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })

  it.each(['PATCH', 'DELETE'])('refuses to %s inactive or foreign criteria', async method => {
    const { db, storage } = fixture()
    await withApi(storage, 'ORGANIZER', async send => {
      for (const criterionId of [legacy, foreign]) {
        const response = await send(method, path + '/' + criterionId, method === 'PATCH' ? { name: 'Edited' } : undefined)
        expect(response.status).toBe(404)
        expect(await response.json()).toMatchObject({ error: { code: 'CRITERION_NOT_FOUND' } })
      }
    })
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })

  it('returns 403 to a judge before reading the event', async () => {
    const { serializable, storage } = fixture()
    await withApi(storage, 'JUDGE', async send => {
      const response = await send('GET', path)
      expect(response.status).toBe(403)
      expect(response.headers.get('cache-control')).toBe('no-store')
      expect(await response.json()).toMatchObject({ error: { code: 'FORBIDDEN' } })
    })
    expect(serializable).not.toHaveBeenCalled()
  })

  it.each([id(99), 'invalid-id'])('returns 404 for unavailable event %s', async missing => {
    const { db, storage } = fixture()
    await withApi(storage, 'ORGANIZER', async send => {
      const response = await send('GET', '/api/organizer/criteria/' + missing)
      expect(response.status).toBe(404)
      expect(await response.json()).toMatchObject({ error: { code: 'EVENT_NOT_FOUND' } })
    })
    expect(db.criterion.findMany).not.toHaveBeenCalled()
  })
})
