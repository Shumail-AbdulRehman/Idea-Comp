import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { judgeTeamsSchema, teamDetailsSchema } from '@pitchrank/contracts/teams'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { ReadingState } from '../session/judge-frame'
import { TeamProfileSummary } from '../team-profile/team-profile'
import { LoadingPage } from '../../shared/ui/loading'

export function TeamProfileResource({ userId }: { userId: string }) {
  const { teamId } = useParams<{ teamId: string }>()
  const teamPath = encodeURIComponent(teamId ?? '')
  const profile = useQuery({
    queryKey: ['judge-team-profile', userId, teamId],
    queryFn: ({ signal }) => request('/judge/teams/' + teamPath, teamDetailsSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
  const { data: dashboard } = useQuery(dashboardQuery(userId))
  const { data: roster } = useQuery({
    queryKey: ['judge-teams', userId],
    queryFn: ({ signal }) => request('/judge/teams', judgeTeamsSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
  const accessError = profile.error instanceof ApiError && [401, 403, 404].includes(profile.error.status)
  const team = accessError ? undefined : profile.data
  const presenter = dashboard?.event.status === 'JUDGING' ? dashboard.presenter : null
  const onStage = !!team && presenter?.id === team.id
  const ballotStatus = roster?.teamSummaries.find(summary => summary.id === team?.id)?.ballotStatus
    ?? (onStage ? presenter?.ballotStatus : undefined)
  const actionLabel = ballotStatus === 'SUBMITTED' ? 'View your ballot'
    : ballotStatus === 'NOT_STARTED' ? 'Score this pitch' : 'Open scorecard'

  return <div className="pr-team-profile-route">
    <Link className="pr-team-profile-back" to="/judge/teams"><ArrowLeft size={16} aria-hidden="true" />Teams</Link>
    {team ? <TeamProfileSummary key={team.id} team={team} showMemberContacts onStage={onStage}
      action={<Button asChild size="large" variant={onStage && ballotStatus === 'NOT_STARTED' ? 'live' : 'primary'}>
        <Link to={'/judge/evaluate/' + teamPath}>{actionLabel}<ArrowRight size={16} aria-hidden="true" /></Link>
      </Button>} /> :
      profile.isPending ? <LoadingPage layout="brief" label="Loading team profile" /> :
      <ReadingState title="Team profile unavailable"
        error={profile.error} retry={profile.isError ? () => void profile.refetch() : undefined} />}
  </div>
}
