import type { DashboardData, BallotStatus } from '@pitchrank/contracts/dashboard'
import type { JudgeTeams } from '@pitchrank/contracts/teams'

type Team = DashboardData['upcoming'][number]
type Event = DashboardData['event'] & { currentTeamId: string | null; maxScore: number }

export interface OwnedBallot {
  teamId: string
  status: 'DRAFT' | 'SUBMITTED'
  submittedAt: Date | null
  scores: readonly number[]
}

export interface JudgeViewInput {
  viewer: DashboardData['viewer']
  event: Event
  teams: readonly Team[]
  ownedBallots: readonly OwnedBallot[]
}

function state(ballot: OwnedBallot | undefined): BallotStatus {
  return ballot?.status === 'SUBMITTED' ? 'SUBMITTED' : 'NOT_STARTED'
}

export function buildDashboard({ viewer, event, teams, ownedBallots }: JudgeViewInput): DashboardData {
  const { currentTeamId, maxScore, ...publicEvent } = event
  const ordered = [...teams].sort((a, b) => a.pitchOrder - b.pitchOrder)
  const own = new Map(ownedBallots.map(ballot => [ballot.teamId, ballot]))
  const current = ordered.find(team => team.id === currentTeamId)
  const assigned = ordered.map(team => ({ team, ballot: own.get(team.id) }))
  const submitted = assigned.filter(entry => entry.ballot?.status === 'SUBMITTED')
  const recent = submitted.flatMap(({ team, ballot }) => {
    if (!ballot?.submittedAt) return []
    return [{
      team,
      submittedAt: ballot.submittedAt.toISOString(),
      score: ballot.scores.reduce((sum, points) => sum + points, 0),
      maxScore,
    }]
  }).sort((a, b) => {
    return b.submittedAt.localeCompare(a.submittedAt) || a.team.pitchOrder - b.team.pitchOrder
  }).slice(0, 3)
  return {
    viewer,
    event: publicEvent,
    progress: {
      total: teams.length,
      submitted: submitted.length,
      untouched: teams.length - submitted.length,
    },
    presenter: current ? { ...current, ballotStatus: state(own.get(current.id)) } : null,
    upcoming: ordered.filter(team => !current || team.pitchOrder > current.pitchOrder).slice(0, 3),
    recent,
  }
}

export function buildTeamList(input: JudgeViewInput, panelSubmissions: ReadonlyMap<string, number>): JudgeTeams {
  const own = new Map(input.ownedBallots.map(ballot => [ballot.teamId, ballot]))
  return {
    competitionId: input.event.id,
    panelSize: input.viewer.panelSize,
    teamSummaries: [...input.teams].sort((a, b) => a.pitchOrder - b.pitchOrder).map(team => ({
      ...team, ballotStatus: state(own.get(team.id)), panelSubmitted: panelSubmissions.get(team.id) ?? 0,
    })),
  }
}
