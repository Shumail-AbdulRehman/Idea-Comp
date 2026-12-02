import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { dashboardSchema } from '@pitchrank/contracts'
import { JudgeDashboard } from '../dashboard/dashboard'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'

function WorkspaceStatus({ title, detail, onRetry }: { title: string; detail: string; onRetry?: () => void }) {
  return <main className="unavailable-route"><h1>{title}</h1><p>{detail}</p>{onRetry && <Button onClick={onRetry}>Try again</Button>}</main>
}

function JudgeWorkspace() {
  const navigate = useNavigate()
  const queries = useQueryClient()
  const session = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const user = session.data?.user
  const authorized = user?.role === 'JUDGE'
  const dashboard = useQuery({
    queryKey: ['judge-dashboard', user?.id],
    queryFn: ({ signal }) => request('/judge/dashboard', dashboardSchema, { signal }),
    enabled: authorized,
    ...eventRefresh,
    retry: false,
  })
  const signOut = useMutation({
    mutationFn: () => logout(session.data!.csrfToken),
    onSuccess: () => {
      queries.clear()
      void navigate('/sign-in', { replace: true })
    },
  })

  if (session.isPending) return <WorkspaceStatus title="Loading your workspace" detail="Checking your session." />
  if (session.error instanceof ApiError && session.error.status === 401 ||
      dashboard.error instanceof ApiError && dashboard.error.status === 401) return <Navigate to="/sign-in" replace />
  if (session.isError) return <WorkspaceStatus title="Could not check your session" detail="Check your connection and try again." onRetry={() => void session.refetch()} />
  if (!authorized) return <Navigate to="/organizer" replace />
  if (dashboard.isPending) return <WorkspaceStatus title="Loading the judging desk" detail="Fetching the current pitch and your progress." />
  if (dashboard.error instanceof ApiError && dashboard.error.status === 403) {
    return <WorkspaceStatus title="Competition unavailable" detail={dashboard.error.message} />
  }
  if (!dashboard.data) return <WorkspaceStatus title="Could not load the judging desk" detail="Check your connection and try again." onRetry={() => void dashboard.refetch()} />

  return <JudgeDashboard data={dashboard.data} basePath="/judge"
    signOut={() => signOut.mutate()} signOutPending={signOut.isPending} signOutError={signOut.isError} />
}

export const routes: RouteObject[] = [
  { path: '/judge', element: <JudgeWorkspace /> },
]
