import { useQuery } from '@tanstack/react-query'
import type { RouteObject } from 'react-router-dom'
import { standingsSchema } from '@pitchrank/contracts/standings'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { JudgeFrame, ReadingState } from '../session/judge-frame'
import { Leaderboard } from './leaderboard'
import './leaderboard.css'

function LeaderboardResource({ userId }: { userId: string }) {
  const key = ['standings', userId]
  const standings = useQuery({ queryKey: key, queryFn: ({ signal }) => request('/standings', standingsSchema, { signal }), retry: false, ...eventRefresh })
  if (standings.isPending) return <ReadingState title="Loading the standings" />
  if (!standings.data || standings.error instanceof ApiError && [401, 403].includes(standings.error.status)) return <ReadingState title="Standings unavailable" error={standings.error} retry={() => void standings.refetch()} />
  return <Leaderboard standings={standings.data} />
}

export const routes: RouteObject[] = [
  { path: '/judge/leaderboard', element: <JudgeFrame>{session => <LeaderboardResource userId={session.user.id} />}</JudgeFrame> },
]
