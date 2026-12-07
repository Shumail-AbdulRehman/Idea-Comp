import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import { judgeTeamsSchema, type JudgeTeams } from '@pitchrank/contracts/teams'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'
import { Shell } from '../../shared/ui/shell'
import { FreshnessProvider, useFrameFreshness } from '../../shared/ui/page-state'
import { currentSession, logout, sessionKey } from './session-api'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { LoadingPage } from '../../shared/ui/loading'
import type { LoadingLayout } from '../../shared/ui/loading'
import { EventClosed } from './event-closed'

export function ReadingState({ title, error, retry }: { title: string; error?: Error | null; retry?: () => void }) {
  if (error instanceof ApiError && error.status === 401) return <Navigate to="/sign-in" replace />
  if (title === 'Competition unavailable' && error instanceof ApiError && error.status === 403 && error.code === 'EVENT_NOT_CURRENT') {
    return <ClosedEventReadingState message={error.message} />
  }
  const reload = error instanceof ApiError && error.code === 'RESPONSE_MISMATCH'
  return <section className="pr-panel pr-state-note" aria-live="polite">
    <h2>{title}</h2>
    {error && <p>{error.message}</p>}
    {reload ? <Button variant="quiet" onClick={() => window.location.reload()}>Reload PitchRank</Button> :
      retry && <Button variant="quiet" onClick={retry}>Try again</Button>}
  </section>
}

function useJudgeSignOut(session: CurrentSession | undefined) {
  const navigate = useNavigate()
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => session ? logout(session.csrfToken) : Promise.reject(new Error('Session unavailable')),
    onSuccess: () => {
      client.clear()
      void navigate('/sign-in', { replace: true })
    },
  })
}

function ClosedEventReadingState({ message }: { message: string }) {
  const client = useQueryClient()
  const session = client.getQueryData<CurrentSession>(sessionKey)
  const signOut = useJudgeSignOut(session)
  if (!session) return <Navigate to="/sign-in" replace />
  return <EventClosed message={message} signOut={() => signOut.mutate()}
    signOutPending={signOut.isPending} signOutError={signOut.isError} />
}

export const eventLabels = { SETUP: 'Setting up', JUDGING: 'Judging in progress', COMPLETED: 'Judging completed' }

export function judgeTeamsQuery(userId: string) {
  return queryOptions({
    queryKey: ['judge-teams', userId] as const,
    queryFn: ({ signal }) => request('/judge/teams', judgeTeamsSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
}

export function owedJudgeTeams(dashboard: DashboardData | undefined, teams: JudgeTeams | undefined) {
  const presenter = dashboard?.event.status === 'JUDGING' ? dashboard.presenter : null
  if (!presenter || teams?.competitionId !== dashboard?.event.id) return []
  return teams?.teamSummaries.filter(team => team.pitchOrder < presenter.pitchOrder && team.ballotStatus !== 'SUBMITTED') ?? []
}

export function JudgeFrame({ children, loading = 'list', loadingLabel = 'Loading' }: {
  children: (session: CurrentSession) => ReactNode
  loading?: LoadingLayout
  loadingLabel?: string
}) {
  const session = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const user = session.data?.user
  const authorized = user?.role === 'JUDGE'
  const dashboard = useQuery({ ...dashboardQuery(user?.id ?? ''), enabled: authorized })
  const teams = useQuery({ ...judgeTeamsQuery(user?.id ?? ''), enabled: authorized })
  const freshness = useFrameFreshness(dashboard, teams)
  const signOut = useJudgeSignOut(session.data)

  if (session.isPending) return <LoadingPage withShell layout={loading} label={loadingLabel} />
  if (!session.data || session.error instanceof ApiError && [401, 403].includes(session.error.status)) {
    return <ReadingState title="Could not check your session" error={session.error} retry={() => void session.refetch()} />
  }
  if (!authorized) return <Navigate to="/organizer" replace />
  if (dashboard.error instanceof ApiError && [401, 403].includes(dashboard.error.status)) {
    return <ReadingState title="Competition unavailable" error={dashboard.error} />
  }

  const data = dashboard.data
  const event = data?.event
  const owed = owedJudgeTeams(data, teams.data).length
  return <Shell basePath="/judge" event={event?.name ?? 'Current event'} status={event?.status ?? 'SETUP'}
    judge={data?.viewer ?? { name: session.data.user.displayName, seat: 1, panelSize: 1 }}
    tabs={[
      { label: 'Desk', href: '/judge', nested: true },
      { label: 'Teams', href: '/judge/teams', nested: true, count: owed ? `${owed} owed` : undefined },
      { label: 'Leaderboard', href: '/judge/leaderboard' },
    ]}
    switcher={{
      label: event?.name ?? 'Current event',
      context: event && { SETUP: 'Setting up', JUDGING: 'Judging open', COMPLETED: 'Judging closed' }[event.status],
      logoUrl: event?.logoUrl,
      live: event?.status === 'JUDGING',
    }}
    freshness={freshness.freshness}
    signOut={() => signOut.mutate()} signOutPending={signOut.isPending} signOutError={signOut.isError}>
    <FreshnessProvider {...freshness}>
      {dashboard.isError && !data
        ? <ReadingState title="Competition unavailable" error={dashboard.error} retry={() => void dashboard.refetch()} />
        : children(session.data)}
    </FreshnessProvider>
  </Shell>
}
