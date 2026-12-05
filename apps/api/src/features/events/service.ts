import { randomUUID } from 'node:crypto'
import type { CreateEventInput, EventSummary } from '@pitchrank/contracts/events'
import { rankResults } from '@pitchrank/contracts/ranking'
import { HttpError } from '../../app/host.js'
import type { Competition, Criterion, Prisma } from '../../generated/prisma/client.js'
import { findCurrentEvent, requireEventById } from '../lifecycle/event-scope.js'

type CriterionSeed = Pick<Criterion, 'name' | 'description' | 'displayOrder' | 'maxPoints'>

async function requireManagedEvent(db: Prisma.TransactionClient, eventId: unknown) {
  const event = await requireEventById(db, eventId)
  if (event.isDemo) throw new HttpError(404, 'EVENT_NOT_FOUND', 'Event not found.')
  return event
}

function groupByEvent<T extends { competitionId: string }>(rows: readonly T[]) {
  const groups = new Map<string, T[]>()
  for (const row of rows) {
    const group = groups.get(row.competitionId)
    if (group) group.push(row)
    else groups.set(row.competitionId, [row])
  }
  return groups
}

async function summarizeEvents(db: Prisma.TransactionClient, events: readonly Competition[]): Promise<EventSummary[]> {
  if (!events.length) return []
  const competitionId = { in: events.map(event => event.id) }
  const completedIds = events.filter(event => event.status === 'COMPLETED').map(event => event.id)
  const [teams, assignments, criteria] = await Promise.all([
    db.team.findMany({
      where: { competitionId },
      select: {
        competitionId: true, id: true, name: true, pitchOrder: true, active: true,
        ballots: {
          where: { status: 'SUBMITTED', team: { active: true } },
          select: {
            judgeId: true,
            scores: {
              where: { competitionId: { in: completedIds }, criterion: { active: true } },
              select: { points: true },
            },
          },
        },
      },
    }),
    db.judgeAssignment.findMany({
      where: { competitionId, judge: { role: 'JUDGE' } },
      select: { competitionId: true, judgeId: true, judge: { select: { active: true } } },
    }),
    db.criterion.findMany({
      where: { competitionId, active: true },
      select: { competitionId: true, maxPoints: true },
    }),
  ])
  const teamsByEvent = groupByEvent(teams)
  const judgesByEvent = groupByEvent(assignments)
  const criteriaByEvent = groupByEvent(criteria)

  return events.map(event => {
    const eventTeams = teamsByEvent.get(event.id) ?? []
    const activeTeams = eventTeams.filter(team => team.active)
    const judgeIds = new Set((judgesByEvent.get(event.id) ?? [])
      .filter(assignment => event.status !== 'SETUP' || assignment.judge.active)
      .map(assignment => assignment.judgeId))
    const maxima = (criteriaByEvent.get(event.id) ?? []).map(criterion => criterion.maxPoints)
    const submittedBallots = activeTeams.reduce((count, team) =>
      count + team.ballots.filter(ballot => judgeIds.has(ballot.judgeId)).length, 0)

    let winnerTeamName: string | null = null
    if (event.status === 'COMPLETED' && judgeIds.size && maxima.length) {
      const ranking = rankResults(activeTeams.map(team => ({
        id: team.id,
        pitchOrder: team.pitchOrder,
        ballots: team.ballots.map(ballot => ({
          judgeId: ballot.judgeId, submitted: true, scores: ballot.scores.map(score => score.points),
        })),
      })), [...judgeIds], maxima.length, maxima.reduce((sum, points) => sum + points, 0))
      winnerTeamName = activeTeams.find(team => team.id === ranking.teams[0]?.teamId)?.name ?? null
    }

    return {
      id: event.id,
      name: event.name,
      edition: event.edition,
      status: event.status,
      isCurrent: event.isCurrent,
      createdAt: event.createdAt.toISOString(),
      startedAt: event.startedAt?.toISOString() ?? null,
      completedAt: event.completedAt?.toISOString() ?? null,
      teamCount: eventTeams.length,
      activeTeamCount: activeTeams.length,
      judgeCount: judgeIds.size,
      activeCriterionCount: maxima.length,
      highestCriterionPoints: maxima.length ? Math.max(...maxima) : null,
      submittedBallots,
      requiredBallots: judgeIds.size * activeTeams.length,
      winnerTeamName,
    }
  })
}

export async function listEvents(db: Prisma.TransactionClient) {
  const events = await db.competition.findMany({
    where: { isDemo: false },
    orderBy: [{ isCurrent: 'desc' }, { createdAt: 'desc' }, { id: 'asc' }],
  })
  return summarizeEvents(db, events)
}

export async function summarizeEvent(db: Prisma.TransactionClient, event: Competition) {
  const [summary] = await summarizeEvents(db, [event])
  return summary!
}

export async function readEvent(db: Prisma.TransactionClient, eventId: unknown) {
  return summarizeEvent(db, await requireManagedEvent(db, eventId))
}

async function availableSlug(db: Prisma.TransactionClient, name: string) {
  const base = name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'event'
  const matches = await db.competition.findMany({
    where: { OR: [{ slug: base }, { slug: { startsWith: base + '-' } }] },
    select: { slug: true },
  })
  const used = new Set(matches.map(event => event.slug))
  let slug = base
  for (let suffix = 2; used.has(slug); suffix++) slug = base + '-' + suffix
  return slug
}

async function writeCompetition<T>(write: PromiseLike<T>): Promise<T> {
  try {
    return await write
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'P2002') {
      // A concurrent event insert can claim this slug or the single current slot before commit.
      throw Object.assign(new Error('Concurrent event change', { cause: error }), { code: 'P2034' })
    }
    throw error
  }
}

export async function createEvent(
  db: Prisma.TransactionClient,
  actorId: string,
  input: CreateEventInput,
  initialCriteria: readonly CriterionSeed[] = [],
) {
  let criteria = initialCriteria
  if (input.criteriaSource.type === 'copy') {
    const source = await requireManagedEvent(db, input.criteriaSource.eventId)
    criteria = await db.criterion.findMany({
      where: { competitionId: source.id, active: true },
      select: { name: true, description: true, displayOrder: true, maxPoints: true },
      orderBy: { displayOrder: 'asc' },
    })
  }
  const [current, slug] = await Promise.all([findCurrentEvent(db), availableSlug(db, input.name)])
  const event = await writeCompetition(db.competition.create({
    data: { id: randomUUID(), name: input.name, edition: input.edition || null, slug, status: 'SETUP', isCurrent: !current },
  }))
  if (criteria.length) {
    await db.criterion.createMany({ data: criteria.map(criterion => ({ ...criterion, competitionId: event.id })) })
  }
  await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'CREATE_EVENT', reference: event.id } })
  return event
}

export async function makeEventCurrent(db: Prisma.TransactionClient, actorId: string, eventId: unknown) {
  const [target, current] = await Promise.all([requireManagedEvent(db, eventId), findCurrentEvent(db)])
  if (current?.status === 'JUDGING') {
    throw new HttpError(409, 'CURRENT_EVENT_JUDGING', `Close judging in ${current.name} first.`)
  }
  if (target.status !== 'SETUP') {
    throw new HttpError(409, 'EVENT_NOT_IN_SETUP', 'Only events in Setup can become current.')
  }

  let event = target
  if (!target.isCurrent) {
    if (current) await db.competition.update({ where: { id: current.id }, data: { isCurrent: false } })
    event = await writeCompetition(db.competition.update({ where: { id: target.id }, data: { isCurrent: true } }))
  }
  await db.auditEvent.create({ data: { competitionId: event.id, actorId, operation: 'MAKE_CURRENT', reference: event.id } })
  return event
}
