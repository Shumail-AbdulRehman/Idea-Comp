import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { judgeTeamsSchema } from '@pitchrank/contracts/teams'
import { JudgeDashboard } from '../dashboard/dashboard'
import { ReadingState } from '../session/judge-frame'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Shell } from '../../shared/ui/shell'
import { dashboardQuery } from './dashboard-query'
import { LoadingPage } from '../../shared/ui/loading'

function JudgeWorkspace() {
  const navigate = useNavigate()
  const queries = useQueryClient()
  const session = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const user = session.data?.user
  const authorized = user?.role === 'JUDGE'
  const dashboard = useQuery({ ...dashboardQuery(user?.id ?? ''), enabled: authorized })
  const teams = useQuery({
    queryKey: ['judge-teams', user?.id],
    queryFn: ({ signal }) => request('/judge/teams', judgeTeamsSchema, { signal }),
    enabled: authorized,
    retry: false,
    ...eventRefresh,
  })
  const signOut = useMutation({
    mutationFn: () => logout(session.data!.csrfToken),
    onSuccess: () => {
      queries.clear()
      void navigate('/sign-in', { replace: true })
    },
  })

  if (session.isPending) return <LoadingPage withShell layout="desk" label="Loading your desk" />
  if (session.isError) {
    return <ReadingState title="Could not check your session" error={session.error} retry={() => void session.refetch()} />
  }
  if (!authorized) return <Navigate to="/organizer" replace />
  if (dashboard.isPending) return <LoadingPage withShell layout="desk" label="Loading your desk" />
  if (dashboard.error instanceof ApiError && [401, 403].includes(dashboard.error.status)) {
    return <ReadingState title="Competition unavailable" error={dashboard.error} />
  }
  if (!dashboard.data) {
    return <ReadingState title="Could not load the judging desk" error={dashboard.error} retry={() => void dashboard.refetch()} />
  }

  const { event, viewer } = dashboard.data
  const teamsUnavailable = !teams.data || teams.error instanceof ApiError && [401, 403].includes(teams.error.status)
  return (
    <Shell basePath="/judge" event={event.name} logoUrl={event.logoUrl} status={event.status} judge={viewer}
      signOut={() => signOut.mutate()} signOutPending={signOut.isPending} signOutError={signOut.isError}>
      {teams.isPending ? <LoadingPage layout="desk" label="Loading your desk" /> : teamsUnavailable
        ? <ReadingState title="Could not load the run of show" error={teams.error} retry={() => void teams.refetch()} />
        : <JudgeDashboard data={dashboard.data} teams={teams.data.teamSummaries} basePath="/judge" />}
    </Shell>
  )
}

export const routes: RouteObject[] = [
  { path: '/judge', element: <JudgeWorkspace /> },
]
