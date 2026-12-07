import { useQuery } from '@tanstack/react-query'
import type { RouteObject } from 'react-router-dom'
import { standingsSchema } from '@pitchrank/contracts/standings'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { JudgeFrame, ReadingState } from '../session/judge-frame'
import { Leaderboard } from './leaderboard'
import { PageState } from '../../shared/ui/page-state'

function LeaderboardResource({ userId }: { userId: string }) {
  const key = ['standings', userId]
  const standings = useQuery({ queryKey: key, queryFn: ({ signal }) => request('/standings', standingsSchema, { signal }), retry: false, ...eventRefresh })
  const dashboard = useQuery(dashboardQuery(userId))
  if (standings.error instanceof ApiError && [401, 403].includes(standings.error.status)) {
    return <ReadingState title="Competition unavailable" error={standings.error} />
  }
  return <PageState query={standings} page="board" label="Loading the standings" errorTitle="Standings unavailable">
    {data => <Leaderboard key={data.competitionId} standings={data}
      presenter={dashboard.data?.event.id === data.competitionId ? dashboard.data.presenter : null} />}
  </PageState>
}

export const routes: RouteObject[] = [
  { path: '/judge/leaderboard', element: <JudgeFrame loading="board" loadingLabel="Loading the standings">{session => <LeaderboardResource userId={session.user.id} />}</JudgeFrame> },
]
