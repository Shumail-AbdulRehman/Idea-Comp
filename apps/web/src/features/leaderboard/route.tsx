import { useQuery } from '@tanstack/react-query'
import type { RouteObject } from 'react-router-dom'
import { standingsSchema } from '@pitchrank/contracts/standings'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { JudgeFrame, ReadingState } from '../session/judge-frame'
import { Leaderboard } from './leaderboard'
import { LoadingPage } from '../../shared/ui/loading'

function LeaderboardResource({ userId }: { userId: string }) {
  const key = ['standings', userId]
  const standings = useQuery({ queryKey: key, queryFn: ({ signal }) => request('/standings', standingsSchema, { signal }), retry: false, ...eventRefresh })
  const dashboard = useQuery(dashboardQuery(userId))
  if (standings.isPending) return <LoadingPage layout="board" label="Loading the standings" />
  if (!standings.data || standings.error instanceof ApiError && [401, 403].includes(standings.error.status)) return <ReadingState title="Standings unavailable" error={standings.error} retry={() => void standings.refetch()} />
  if (dashboard.isPending) return <LoadingPage layout="board" label="Loading the standings" />
  const presenter = dashboard.data?.event.id === standings.data.competitionId ? dashboard.data.presenter : null
  return <Leaderboard key={userId} standings={standings.data} presenter={presenter} />
}

export const routes: RouteObject[] = [
  { path: '/judge/leaderboard', element: <JudgeFrame loading="board" loadingLabel="Loading the standings">{session => <LeaderboardResource userId={session.user.id} />}</JudgeFrame> },
]
