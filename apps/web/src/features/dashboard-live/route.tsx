import { useQuery } from '@tanstack/react-query'
import type { RouteObject } from 'react-router-dom'
import { ballotSchema } from '@pitchrank/contracts/ballot'
import { JudgeDashboard } from '../dashboard/dashboard'
import { JudgeFrame, ReadingState, judgeTeamsQuery } from '../session/judge-frame'
import { ApiError, request } from '../../shared/http/client'
import { PageState } from '../../shared/ui/page-state'
import { dashboardQuery } from './dashboard-query'

function DeskResource({ userId }: { userId: string }) {
  const dashboard = useQuery(dashboardQuery(userId))
  const roster = useQuery(judgeTeamsQuery(userId))
  const presenter = dashboard.data?.presenter
  const submitted = dashboard.data?.recent.find(entry => entry.team.id === presenter?.id)
  const ballot = useQuery({
    queryKey: ['ballot', userId, presenter?.id ?? ''],
    queryFn: ({ signal }) => request('/ballots/' + encodeURIComponent(presenter?.id ?? ''), ballotSchema, { signal }),
    enabled: dashboard.data?.event.status === 'JUDGING' && presenter?.ballotStatus === 'SUBMITTED' && !submitted,
    retry: false,
  }).data
  const submittedPresenter = ballot?.competitionId === dashboard.data?.event.id && ballot?.ballot.status === 'SUBMITTED'
    ? { score: ballot.ballot.scores.reduce((score, item) => score + item.points, 0),
      maxScore: ballot.criteria.reduce((score, criterion) => score + criterion.maxPoints, 0) } : undefined
  if (roster.error instanceof ApiError && [401, 403].includes(roster.error.status)) {
    return <ReadingState title="Competition unavailable" error={roster.error} />
  }
  const data = roster.data?.competitionId === dashboard.data?.event.id ? dashboard.data : undefined
  const fetchStatus = dashboard.fetchStatus === 'paused' || roster.fetchStatus === 'paused' ? 'paused' as const : dashboard.fetchStatus
  const query = {
    data,
    isPending: dashboard.isPending || roster.isPending && !dashboard.isError,
    isError: dashboard.isError || roster.isError,
    error: dashboard.error ?? roster.error,
    dataUpdatedAt: Math.min(dashboard.dataUpdatedAt, roster.dataUpdatedAt),
    fetchStatus,
    refetch: () => {
      void roster.refetch()
      return dashboard.refetch()
    },
  }
  return <PageState query={query} page="desk" label="Loading your desk"
    errorTitle={roster.isError ? 'Could not load the run of show' : 'Could not load the judging desk'}>
    {view => <JudgeDashboard data={view} teams={roster.data?.teamSummaries ?? []} basePath="/judge" submittedPresenter={submittedPresenter} />}
  </PageState>
}

export const routes: RouteObject[] = [
  { path: '/judge', element: <JudgeFrame loading="desk" loadingLabel="Loading your desk">
    {session => <DeskResource userId={session.user.id} />}
  </JudgeFrame> },
]
