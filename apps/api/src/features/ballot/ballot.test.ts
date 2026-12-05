import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { Prisma } from '../../generated/prisma/client'
import type { Storage } from '../../storage/client'
import { feature } from './routes'
import { assertJudgingOpen, validateBallotWrite } from './service'

const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const competitionId = id(1)
const teamId = id(2)
const judgeId = id(3)
const criteria = [
  { id: id(4), name: 'Customer evidence', description: null, maxPoints: 10 },
  { id: id(5), name: 'Clarity', description: null, maxPoints: 5 },
]
const command = { scores: [{ criterionId: criteria[0].id, points: 10 }, { criterionId: criteria[1].id, points: 5 }], remarks: '' }

function fixture(active = true) {
  const team = { id: teamId, competitionId, active, name: 'Lumen', project: 'Heat loss model', pitchOrder: 1,
    description: null, teamLead: null, organization: null, members: [] }
  const db = {
    competition: { findFirst: vi.fn().mockResolvedValue({ id: competitionId, name: 'Health-Tech Sprint', status: 'JUDGING' }) },
    criterion: { findMany: vi.fn().mockResolvedValue(criteria) },
    judgeAssignment: { findUnique: vi.fn().mockResolvedValue({ seat: 1, judge: { active: true } }) },
    team: { findFirst: vi.fn(async ({ where }: Prisma.TeamFindFirstArgs) =>
      where?.id === team.id && where.competitionId === team.competitionId && where.active === team.active ? team : null) },
    ballot: { findUnique: vi.fn().mockResolvedValue(null), create: vi.fn().mockResolvedValue({ id: id(6) }) },
    score: { createMany: vi.fn().mockResolvedValue({ count: criteria.length }) },
  }
  const serializable = async (work: (transaction: typeof db) => Promise<unknown>) => work(db)
  return { db, storage: { serializable } as unknown as Storage }
}

async function requestBallot(storage: Storage, body?: unknown) {
  const app = createApp({
    config: readConfig({ NODE_ENV: 'test' }), storage, features: [feature],
    requireSession: (_request, response, next) => {
      response.locals.session = {
        account: { id: judgeId, displayName: 'Amira', role: 'JUDGE' },
        sessionId: id(7), csrfToken: 'unused', expiresAt: new Date(),
      }
      next()
    },
  })
  const server = createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const { port } = server.address() as AddressInfo
    const url = `http://127.0.0.1:${port}/api/ballots/${teamId}`
    const response = body === undefined ? await fetch(url) : await fetch(`${url}/submit`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
    return { status: response.status, body: await response.json() }
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

describe('final submissions', () => {
  it('requires exactly one score per active criterion', () => {
    const [firstScore, secondScore] = command.scores
    expect(() => validateBallotWrite(command, criteria, false)).not.toThrow()
    expect(() => validateBallotWrite({ ...command, scores: [firstScore] }, criteria, false)).toThrow(/every criterion/)
    expect(() => validateBallotWrite({ ...command, scores: [firstScore, firstScore] }, criteria, false)).toThrow(/unique/)
    expect(() => validateBallotWrite({ ...command, scores: [firstScore, { ...secondScore, criterionId: id(9) }] }, criteria, false)).toThrow(/unique/)
  })

  it('rejects repeat submission and submissions while judging is closed', () => {
    expect(() => validateBallotWrite(command, criteria, true)).toThrow(/final/)
    expect(() => assertJudgingOpen('COMPLETED')).toThrow(/open/)
  })

  it('returns the current event’s criterion maxima in a ballot read', async () => {
    const { db, storage } = fixture()
    const response = await requestBallot(storage)
    expect(response).toMatchObject({ status: 200, body: { competitionId, criteria, ballot: { status: 'NOT_STARTED' } } })
    expect(db.competition.findFirst).toHaveBeenCalledWith({ where: { isCurrent: true } })
    expect(db.criterion.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { competitionId, active: true }, select: { id: true, name: true, description: true, maxPoints: true },
    }))
  })

  it('accepts a score of 10 for its criterion and returns both maxima in the submitted ballot', async () => {
    const { db, storage } = fixture()
    const response = await requestBallot(storage, command)
    expect(response).toMatchObject({ status: 200, body: { competitionId, criteria,
      ballot: { status: 'SUBMITTED', scores: command.scores } } })
    expect(db.score.createMany).toHaveBeenCalledWith({
      data: command.scores.map(score => ({ ...score, competitionId, ballotId: id(6) })),
    })
  })

  it.each([[11, 5], [10, 6], [0, 5], [1.5, 5]])('refuses scores of %s and %s with INVALID_SCORE', async (first, second) => {
    const { db, storage } = fixture()
    const response = await requestBallot(storage, { ...command, scores: [first, second].map((points, index) => ({
      criterionId: criteria[index].id, points,
    })) })
    expect(response).toEqual({ status: 400, body: { error: {
      code: 'INVALID_SCORE', message: "Each score must be a whole number from 1 to the criterion's highest score.",
    } } })
    expect(db.ballot.create).not.toHaveBeenCalled()
    expect(db.score.createMany).not.toHaveBeenCalled()
  })

  it('keeps INVALID_BALLOT for a malformed ballot body', async () => {
    const { storage } = fixture()
    await expect(requestBallot(storage, { ...command, remarks: null })).resolves.toMatchObject({
      status: 400, body: { error: { code: 'INVALID_BALLOT' } },
    })
  })

  it('hides inactive teams from ballot reads and refuses their submissions', async () => {
    const { db, storage } = fixture(false)
    await expect(requestBallot(storage)).resolves.toMatchObject({ status: 404, body: { error: { code: 'TEAM_NOT_FOUND' } } })
    await expect(requestBallot(storage, command)).resolves.toMatchObject({ status: 404, body: { error: { code: 'TEAM_NOT_FOUND' } } })
    expect(db.team.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: teamId, competitionId, active: true } }))
    expect(db.ballot.create).not.toHaveBeenCalled()
    expect(db.score.createMany).not.toHaveBeenCalled()
  })
})
