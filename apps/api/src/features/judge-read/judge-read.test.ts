import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it, vi } from 'vitest'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { Prisma } from '../../generated/prisma/client'
import type { Storage } from '../../storage/client'
import { feature as ballots } from '../ballot/routes'
import { feature as standings } from '../standings/routes'
import { feature as judgeReads } from './routes'
import { buildDashboard, buildTeamList } from './service'
import type { JudgeViewInput } from './service'

const team = (id: string, pitchOrder: number) => ({ id, name: id, project: id, pitchOrder })
const input: JudgeViewInput = {
  viewer: { name: 'Amira', role: 'JUDGE', seat: 1, panelSize: 3 },
  event: { id: 'event', name: 'Launchpad', status: 'JUDGING', currentTeamId: 'nova', criterionCount: 3, maxScore: 20 },
  teams: [team('atlas', 12), team('nova', 9), team('quantum', 10), team('vision', 8), team('innovators', 11)],
  ownedBallots: [
    { teamId: 'nova', status: 'DRAFT', submittedAt: null, scores: [5, 4, 4, 5] },
    { teamId: 'vision', status: 'SUBMITTED', submittedAt: new Date('2026-12-02T10:56:00Z'), scores: [5, 5, 9] },
  ],
}

const id = (number: number) => '00000000-0000-4000-8000-' + String(number).padStart(12, '0')
const competitionId = id(1)
const teamId = id(2)
const judgeId = id(3)

function fixture(assignedToCurrent = true) {
  const event = { id: competitionId, name: 'Health-Tech Sprint', status: 'JUDGING', logoUrl: null, currentTeamId: teamId }
  const assignments = ['Amira', 'Jonah', 'Anika'].map((displayName, index) => ({
    judgeId: id(3 + index), seat: index + 1, judge: { active: true, displayName },
  }))
  const maxima = [5, 5, 10]
  const submittedAt = new Date('2026-12-02T10:56:00Z')
  const ballots = [[5, 5, 10], [4, 4, 10], [5, 5, 6]].map((scores, index) => ({
    judgeId: assignments[index].judgeId, teamId, status: 'SUBMITTED', submittedAt, scores: scores.map(points => ({ points })),
  }))
  const db = {
    competition: { findFirst: vi.fn().mockResolvedValue(event) },
    criterion: { aggregate: vi.fn(async ({ where }: Prisma.CriterionAggregateArgs) => {
      const points = where?.competitionId === competitionId && where.active === true ? maxima : []
      return { _count: points.length, _sum: { maxPoints: points.reduce((sum, maxPoints) => sum + maxPoints, 0) } }
    }) },
    judgeAssignment: {
      findUnique: vi.fn().mockResolvedValue(assignedToCurrent ? assignments[0] : null),
      findFirst: vi.fn().mockResolvedValue({ competition: { name: 'RIXON 26', status: 'COMPLETED' } }),
      count: vi.fn().mockResolvedValue(assignments.length), findMany: vi.fn().mockResolvedValue(assignments),
    },
    team: { findMany: vi.fn().mockResolvedValue([{ ...team(teamId, 1), ballots }]) },
    ballot: { findMany: vi.fn().mockResolvedValue([ballots[0]]) },
  }
  const serializable = async (work: (transaction: typeof db) => Promise<unknown>) => work(db)
  return { db, storage: { serializable } as unknown as Storage }
}

async function requestJudge(storage: Storage, path: string, method = 'GET') {
  const app = createApp({
    config: readConfig({ NODE_ENV: 'test' }), storage, features: [judgeReads, ballots, standings],
    requireSession: (_request, response, next) => {
      response.locals.session = {
        account: { id: judgeId, displayName: 'Amira', role: 'JUDGE' },
        sessionId: id(6), csrfToken: 'unused', expiresAt: new Date(),
      }
      next()
    },
  })
  const server = createServer(app).listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const { port } = server.address() as AddressInfo
    const response = await fetch(`http://127.0.0.1:${port}/api${path}`, method === 'GET' ? undefined : {
      method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scores: [], remarks: '' }),
    })
    return { status: response.status, body: await response.json() }
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

describe('judge-owned reads', () => {
  it('returns the current pitch and ordered queue with personal progress', () => {
    const result = buildDashboard(input)
    expect(result.progress).toEqual({ total: 5, submitted: 1, untouched: 4 })
    expect(result.presenter).toMatchObject({ name: 'nova', ballotStatus: 'NOT_STARTED' })
    expect(result.upcoming.map(entry => entry.id)).toEqual(['quantum', 'innovators', 'atlas'])
    expect(result.recent).toMatchObject([{ score: 19, maxScore: 20 }])
  })

  it('does not derive personal state from another judge or from inactive teams', () => {
    const result = buildDashboard({ ...input, ownedBallots: [], event: { ...input.event, currentTeamId: 'inactive' } })
    expect(result.presenter).toBeNull()
    expect(result.progress).toEqual({ total: 5, submitted: 0, untouched: 5 })
    expect(result.recent).toEqual([])
  })

  it('projects separate panel submission counts with the viewer’s own statuses', () => {
    const teamList = buildTeamList(input, new Map([['nova', 2]]))
    expect(teamList.teamSummaries[1]).toMatchObject({ id: 'nova', ballotStatus: 'NOT_STARTED', panelSubmitted: 2 })
    expect(teamList.teamSummaries[2]).toMatchObject({ id: 'quantum', ballotStatus: 'NOT_STARTED', panelSubmitted: 0 })
    expect(teamList.teamSummaries[1]).not.toHaveProperty('scores')
  })
})

describe('current event judge routes', () => {
  it('reports a seven-judge panel including a viewer in seat seven', async () => {
    const { db, storage } = fixture()
    db.judgeAssignment.count.mockResolvedValueOnce(7)
    db.judgeAssignment.findUnique.mockResolvedValueOnce({
      judgeId, seat: 7, judge: { active: true, displayName: 'Amira' },
    })
    await expect(requestJudge(storage, '/judge/dashboard')).resolves.toMatchObject({
      status: 200, body: { viewer: { seat: 7, panelSize: 7 } },
    })
  })

  it('reports a maximum of 20 on the dashboard for active criteria scored out of 5, 5 and 10', async () => {
    const { db, storage } = fixture()
    await expect(requestJudge(storage, '/judge/dashboard')).resolves.toMatchObject({ status: 200, body: {
      event: { id: competitionId, criterionCount: 3 }, recent: [{ score: 20, maxScore: 20 }],
    } })
    expect(db.criterion.aggregate).toHaveBeenCalledWith({
      where: { competitionId, active: true }, _count: true, _sum: { maxPoints: true },
    })
    expect(db.team.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { competitionId, active: true } }))
  })

  it('uses the active rubric maximum for the panel total and ranking percentages', async () => {
    const { db, storage } = fixture()
    await expect(requestJudge(storage, '/standings')).resolves.toMatchObject({ status: 200, body: {
      competitionId, maximum: 60, submittedBallots: 3,
      teams: [{ id: teamId, rank: 1, total: 54, percentage: 90 }],
    } })
    expect(db.criterion.aggregate).toHaveBeenCalledWith({
      where: { competitionId, active: true }, _count: true, _sum: { maxPoints: true },
    })
    expect(db.team.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { competitionId, active: true } }))
  })

  it.each([
    ['GET', '/judge/dashboard'], ['GET', '/judge/teams'], ['GET', `/judge/teams/${teamId}`],
    ['GET', `/ballots/${teamId}`], ['PUT', `/ballots/${teamId}/submit`], ['GET', '/standings'],
  ])('%s %s refuses a judge assigned to a completed non-current event', async (method, path) => {
    const { db, storage } = fixture(false)
    await expect(requestJudge(storage, path, method)).resolves.toEqual({ status: 403, body: { error: {
      code: 'EVENT_NOT_CURRENT', message: 'RIXON 26 has ended. Thank you for judging.',
    } } })
    expect(db.competition.findFirst).toHaveBeenCalledWith({ where: { isCurrent: true } })
    expect(db.criterion.aggregate).not.toHaveBeenCalled()
    expect(db.team.findMany).not.toHaveBeenCalled()
  })
})
