import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { NavLink, Navigate, useNavigate } from 'react-router-dom'
import type { EventSummary } from '@pitchrank/contracts/events'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { eventPaths, organizerEventsPath } from '../organizer-event/event-api'
import { AccountMenu, WorkspaceShell } from '../../shared/ui/shell'
import type { ShellEvent } from '../../shared/ui/shell'
import { LoadingPage } from '../../shared/ui/loading'
import type { LoadingLayout } from '../../shared/ui/loading'
import '../../shared/ui/ui.css'

interface OrganizerAccount {
  name: string
  signOut: () => void
  signOutPending: boolean
  signOutError: boolean
}

// OrganizerFrame owns the session; each organizer page renders OrganizerShell, which reads it from here.
const OrganizerAccountContext = createContext<OrganizerAccount | null>(null)

type OrganizerShellProps = { children: ReactNode } & (ShellEvent | {
  event?: EventSummary | null
  currentEvent?: EventSummary | null
  logoUrl?: string | null
})

const completedDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

function isPastEvent(event: EventSummary) {
  return event.status === 'COMPLETED' && !event.isCurrent
}

export function OrganizerShell(props: OrganizerShellProps) {
  const account = useContext(OrganizerAccountContext)
  const identity = <AccountMenu
    name={account?.name ?? 'Organizer'}
    detail="Admin"
    signOut={account?.signOut}
    signOutPending={account?.signOutPending}
    signOutError={account?.signOutError}
  />

  if ('status' in props || 'state' in props) {
    return <WorkspaceShell {...props} workspace="Organizer" basePath="/organizer" identity={identity} />
  }

  const { event, currentEvent, logoUrl, children } = props
  const displayed = event ?? currentEvent
  const readOnly = event && isPastEvent(event) && currentEvent ? {
    completedDate: event.completedAt ? completedDate.format(new Date(event.completedAt)) : 'date unavailable',
    currentEvent: { name: currentEvent.name, path: eventPaths(currentEvent.id).controlRoom },
  } : undefined

  return <WorkspaceShell
    workspace="Organizer"
    basePath={displayed ? eventPaths(displayed.id).controlRoom : organizerEventsPath}
    event={displayed?.name ?? 'No event'}
    edition={displayed?.edition ?? undefined}
    status={displayed?.status ?? 'SETUP'}
    logoUrl={logoUrl}
    eventSwitcherPath={organizerEventsPath}
    hideTabs={!displayed || isPastEvent(displayed)}
    readOnly={readOnly}
    identity={identity}
  >{children}</WorkspaceShell>
}

export function PastEventTabs({ event }: { event: EventSummary }) {
  if (!isPastEvent(event)) return null
  const { results, teams, judges, criteria } = eventPaths(event.id)
  const tabs = [
    { label: 'Results', path: results },
    { label: 'Teams', path: teams },
    { label: 'Judges', path: judges },
    { label: 'Criteria', path: criteria },
  ]

  return <nav className="pr-segmented w-full" aria-label="Past event">
    {tabs.map(({ label, path }) => <NavLink
      key={path}
      to={path}
      className="pr-segment inline-flex items-center"
      style={({ isActive }) => isActive ? { background: 'var(--surface)', color: 'var(--text)' } : undefined}
    >{label}</NavLink>)}
  </nav>
}

export function OrganizerFrame({ children, loading = 'control', loadingLabel = 'Loading' }: {
  children: (session: CurrentSession) => ReactNode
  loading?: LoadingLayout
  loadingLabel?: string
}) {
  const nav = useNavigate()
  const client = useQueryClient()
  const query = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const revoke = useMutation({ mutationFn: () => logout(query.data!.csrfToken), onSuccess: () => {
    client.clear()
    void nav('/sign-in', { replace: true })
  } })
  if (query.isPending) return <LoadingPage withShell layout={loading} label={loadingLabel} />
  if (query.isError) return <ReadingState title="Could not check your session" error={query.error} retry={() => void query.refetch()} />
  if (query.data.user.role !== 'ORGANIZER') return <Navigate to="/judge" replace />
  const account: OrganizerAccount = {
    name: query.data.user.displayName,
    signOut: () => revoke.mutate(),
    signOutPending: revoke.isPending,
    signOutError: revoke.isError,
  }
  return <OrganizerAccountContext.Provider value={account}>{children(query.data)}</OrganizerAccountContext.Provider>
}
