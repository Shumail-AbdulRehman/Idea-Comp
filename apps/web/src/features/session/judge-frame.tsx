import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { dashboardSchema } from '@pitchrank/contracts'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Shell } from '../../shared/ui/shell'
import { currentSession, logout, sessionKey } from './session-api'
import type { CurrentSession } from '@pitchrank/contracts/session'

export function ReadingState({ title, error, retry }: { title: string; error?: Error | null; retry?: () => void }) {
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/sign-in" replace />
  const reload = error instanceof ApiError && error.code === 'RESPONSE_MISMATCH'
  return <section className="pr-panel pr-state-note" aria-live="polite">
    <h2>{title}</h2>
    {error && <p>{error.message}</p>}
    {reload ? <button className="pr-button pr-button-quiet" onClick={() => window.location.reload()}>Reload PitchRank</button> :
      retry && <button className="pr-button pr-button-quiet" onClick={retry}>Try again</button>}
  </section>
}

export const eventLabels = { SETUP: 'Setting up', JUDGING: 'Judging in progress', COMPLETED: 'Judging completed' }

export function JudgeFrame({ children }: { children: (session: CurrentSession) => ReactNode }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const session = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const user = session.data?.user
  const dashboard = useQuery({
    enabled: user?.role === 'JUDGE', queryKey: ['judge-dashboard', user?.id],
    queryFn: ({ signal }) => request('/judge/dashboard', dashboardSchema, { signal }), retry: false, ...eventRefresh,
  })
  const signOut = useMutation({
    mutationFn: () => logout(session.data!.csrfToken),
    onSuccess: () => {
      client.clear()
      void navigate('/sign-in', { replace: true })
    },
  })
  if (session.isPending) return <ReadingState title="Checking your session" />
  if (!session.data || session.error instanceof ApiError && [401, 403].includes(session.error.status)) return <ReadingState title="Could not check your session" error={session.error} retry={() => void session.refetch()} />
  if (session.data.user.role !== 'JUDGE') return <Navigate to="/organizer" replace />
  if (dashboard.isPending) return <ReadingState title="Loading the competition" />
  if (!dashboard.data || dashboard.error instanceof ApiError && [401, 403].includes(dashboard.error.status)) return <ReadingState title="Competition unavailable" error={dashboard.error} retry={() => void dashboard.refetch()} />
  const { viewer, event } = dashboard.data
  return <Shell basePath="/judge" event={event.name} logoUrl={event.logoUrl} state={eventLabels[event.status]} judge={viewer}
    signOut={() => signOut.mutate()} signOutPending={signOut.isPending} signOutError={signOut.isError}>
    {children(session.data)}
  </Shell>
}
