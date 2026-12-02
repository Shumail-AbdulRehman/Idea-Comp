import { HttpError } from '../../app/host.js'
import type { PresenterCommand, Presentation, LifecycleCommand } from '@pitchrank/contracts/lifecycle'
import type { Prisma } from '../../generated/prisma/client.js'

export async function currentCompetition(db: Prisma.TransactionClient, slug: string) {
  const event = await db.competition.findUnique({ where: { slug } })
  if (!event) throw new HttpError(404, 'COMPETITION_NOT_FOUND', 'There is no active PitchRank competition.')
  return event
}

export async function loadPresentation(db: Prisma.TransactionClient, slug: string): Promise<Presentation> {
  const event = await currentCompetition(db, slug)
  const [teams, assignments, ballots] = await Promise.all([
    db.team.findMany({ where: { competitionId: event.id, active: true }, orderBy: { pitchOrder: 'asc' },
      select: { id: true, name: true, project: true, pitchOrder: true } }),
    db.judgeAssignment.findMany({ where: { competitionId: event.id, judge: { role: 'JUDGE', ...(event.status === 'SETUP' ? { active: true } : {}) } },
      orderBy: { seat: 'asc' }, include: { judge: { select: { displayName: true } } } }),
    db.ballot.findMany({ where: { competitionId: event.id, status: 'SUBMITTED' }, select: { teamId: true, judgeId: true } }),
  ])
  const judges = assignments.map(assignment => ({ id: assignment.judgeId, name: assignment.judge.displayName, seat: assignment.seat }))
  const own = new Map(ballots.map(ballot => [ballot.teamId + ':' + ballot.judgeId, 'SUBMITTED' as const]))
  const rows = teams.map(team => ({ ...team, ballots: judges.map(judge => ({
    judgeId: judge.id, status: own.get(team.id + ':' + judge.id) ?? 'NOT_STARTED' as const,
  })) }))
  return {
    competitionId: event.id, name: event.name, logoUrl: event.logoUrl, status: event.status, currentTeamId: event.currentTeamId,
    judges, teams: rows, required: judges.length * teams.length,
    submitted: rows.reduce((count, team) => count + team.ballots.filter(ballot => ballot.status === 'SUBMITTED').length, 0),
  }
}

export function selectPresenter(view: Pick<Presentation, 'currentTeamId' | 'teams' | 'status'>, command: PresenterCommand) {
  if (view.status !== 'JUDGING') throw new HttpError(409, 'JUDGING_NOT_OPEN', 'Open judging before changing the presenter.')
  if (command.action === 'select') {
    if (command.teamId && !view.teams.some(team => team.id === command.teamId)) {
      throw new HttpError(400, 'INVALID_TEAM', 'Choose an active team from this competition.')
    }
    return command.teamId
  }
  const position = view.teams.findIndex(team => team.id === view.currentTeamId)
  if (position < 0 && command.action === 'previous') return null
  return view.teams[position + (command.action === 'next' ? 1 : -1)]?.id ?? view.currentTeamId
}

export function nextCompetitionState(view: Presentation, action: LifecycleCommand['action'], criterionCount: number) {
  if (action === 'start' && view.status === 'SETUP') {
    if (view.judges.length !== 3 || !view.teams.length || !criterionCount) {
      throw new HttpError(409, 'SETUP_INCOMPLETE', 'Assign three active judges and an active team, and use the official RIXON 26 rubric.')
    }
    return 'JUDGING' as const
  }
  if (action === 'close' && view.status === 'JUDGING') {
    if (view.judges.length !== 3 || !view.required || view.submitted !== view.required) {
      throw new HttpError(409, 'BALLOTS_OUTSTANDING', 'Every team needs all three submissions before judging can close.')
    }
    return 'COMPLETED' as const
  }
  if (action === 'reopen' && view.status === 'COMPLETED') return 'JUDGING' as const
  throw new HttpError(409, 'INVALID_TRANSITION', 'That action is unavailable for the current judging state.')
}

export async function retrySerializable<T>(transaction: <R>(run: (db: Prisma.TransactionClient) => Promise<R>) => Promise<R>, run: (db: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await transaction(run)
    } catch (error) {
      if (!(error instanceof Error) || !('code' in error) || error.code !== 'P2034') throw error
      if (attempt >= 2) throw new HttpError(409, 'CONCURRENT_UPDATE', 'Another change finished first. Reload and try again.')
    }
  }
}
