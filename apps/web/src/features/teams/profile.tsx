import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { ballotSchema } from '@pitchrank/contracts/ballot'
import { teamDetailsSchema } from '@pitchrank/contracts/teams'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { PageState } from '../../shared/ui/page-state'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { ReadingState, judgeTeamsQuery } from '../session/judge-frame'
import { TeamProfileSummary } from '../team-profile/team-profile'

function BriefAction({ teamId, userId }: { teamId: string; userId: string }) {
  const { data: dashboard } = useQuery(dashboardQuery(userId))
  const { data: roster } = useQuery(judgeTeamsQuery(userId))
  const presenter = dashboard?.event.status === 'JUDGING' ? dashboard.presenter : null
  const recent = dashboard?.recent.find(item => item.team.id === teamId)
  const status = roster?.teamSummaries.find(item => item.id === teamId)?.ballotStatus
    ?? (presenter?.id === teamId ? presenter.ballotStatus : undefined)
  const teamPath = encodeURIComponent(teamId)
  const result = useQuery({
    queryKey: ['ballot', userId, teamId],
    queryFn: ({ signal }) => request('/ballots/' + teamPath, ballotSchema, { signal }),
    enabled: status === 'SUBMITTED' && !recent,
    retry: false, staleTime: Infinity,
  })
  const submitted = result.data?.competitionId === roster?.competitionId && result.data?.ballot.status === 'SUBMITTED' ? result.data : undefined
  const score = recent ?? (submitted && {
    score: submitted.ballot.scores.reduce((sum, item) => sum + item.points, 0),
    maxScore: submitted.criteria.reduce((sum, criterion) => sum + criterion.maxPoints, 0),
  })

  if (status === 'SUBMITTED') return <Link className="pr-team-profile-score-link" to={'/judge/evaluate/' + teamPath}>
    <Badge tone="ok"><Check size={16} aria-hidden="true" />{score ? `You scored ${score.score} / ${score.maxScore}` : 'View your ballot'}</Badge>
  </Link>
  if (dashboard?.event.status !== 'JUDGING' || !status) return null
  return <Button asChild size="large" variant="live">
    <Link to={'/judge/evaluate/' + teamPath}>Score this team <ArrowRight size={16} aria-hidden="true" /></Link>
  </Button>
}

export function TeamProfileResource({ userId }: { userId: string }) {
  const { teamId } = useParams<{ teamId: string }>()
  const teamPath = encodeURIComponent(teamId ?? '')
  const profile = useQuery({
    queryKey: ['judge-team-profile', userId, teamId],
    queryFn: ({ signal }) => request('/judge/teams/' + teamPath, teamDetailsSchema, { signal }),
    retry: false, ...eventRefresh,
  })
  const { data: dashboard } = useQuery(dashboardQuery(userId))
  if (profile.error instanceof ApiError && [401, 403, 404].includes(profile.error.status)) {
    return <ReadingState title="Team profile unavailable" error={profile.error} retry={() => void profile.refetch()} />
  }
  return <PageState query={profile} page="brief" label="Loading team profile" errorTitle="Team profile unavailable">
    {team => <div className="pr-team-profile-route">
      <Link className="pr-team-profile-back" to="/judge/teams"><ArrowLeft size={16} aria-hidden="true" />Teams</Link>
      <TeamProfileSummary key={team.id} team={team} showMemberContacts
        onStage={dashboard?.event.status === 'JUDGING' && dashboard.presenter?.id === team.id}
        action={<BriefAction teamId={team.id} userId={userId} />} />
    </div>}
  </PageState>
}
