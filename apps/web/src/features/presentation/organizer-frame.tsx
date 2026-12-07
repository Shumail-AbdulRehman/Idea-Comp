import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useId, useRef, type ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import type { EventSummary } from '@pitchrank/contracts/events'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { eventPaths, organizerEventsPath, useMakeCurrent, useOrganizerEvent } from '../organizer-event/event-api'
import { AccountMenu, WorkspaceShell, type ShellFreshness } from '../../shared/ui/shell'
import { ApiError } from '../../shared/http/client'
import { Button } from '../../shared/ui/button'
import { LoadingPage } from '../../shared/ui/loading'
import type { LoadingLayout } from '../../shared/ui/loading'
import { FreshnessProvider, useFrameFreshness } from '../../shared/ui/page-state'

const ManagedShell = createContext(false)

function tabsFor(event: EventSummary) {
  const paths = eventPaths(event.id)
  const roster = [
    { label: 'Teams', href: paths.teams, count: event.teamCount },
    { label: 'Judges', href: paths.judges, count: event.judgeCount },
    { label: 'Criteria', href: paths.criteria, count: event.activeCriterionCount },
  ]
  if (event.status === 'COMPLETED') return [{ label: 'Results', href: paths.results }, ...roster]
  if (event.status === 'SETUP') return [{ label: 'Setup', href: paths.controlRoom }, ...roster]
  return [{ label: 'Control room', href: paths.controlRoom, live: true }, ...roster, { label: 'Results', href: paths.results }]
}

type OrganizerShellProps = {
  children: ReactNode
  event?: EventSummary | null
  currentEvent?: EventSummary | null
  events?: EventSummary[]
  identity?: ReactNode
  freshness?: ShellFreshness
}

export function OrganizerShell({ event, events, identity, freshness, children }: OrganizerShellProps) {
  if (useContext(ManagedShell)) return children
  return <WorkspaceShell workspace="Organizer" eventsPath={organizerEventsPath}
    identity={identity ?? <AccountMenu name="Organizer" detail="Admin" />}
    tabs={event ? tabsFor(event) : []} lifecycle={event?.status} freshness={freshness}
    switcher={{
      label: event?.name ?? 'All events',
      context: event ? event.status === 'COMPLETED' ? 'Read only' : event.isCurrent ? 'Current event' : 'Not current'
        : events?.length ? `${events.length} ${events.length === 1 ? 'event' : 'events'}` : undefined,
      live: event?.status === 'JUDGING',
      allEventsHref: organizerEventsPath,
      events: events?.map(option => ({
        name: option.name, edition: option.edition, stage: option.status, current: option.isCurrent,
        href: eventPaths(option.id).controlRoom,
      })),
    }}>
    <ManagedShell.Provider value>{children}</ManagedShell.Provider>
  </WorkspaceShell>
}

export function MakeCurrentDialog({ target, currentEvent, csrfToken, onClose }: {
  target: EventSummary
  currentEvent: EventSummary | undefined
  csrfToken: string
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const reasonId = useId()
  const makeCurrent = useMakeCurrent(csrfToken)
  const locked = currentEvent?.status === 'JUDGING'

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    cancel.current?.focus()
  }, [])

  return <dialog ref={dialog} className="pr-dialog pr-make-current-dialog" aria-labelledby={titleId}
    aria-describedby={locked ? `${descriptionId} ${reasonId}` : descriptionId} onClose={onClose}
    onCancel={event => { if (makeCurrent.isPending) event.preventDefault() }}>
    <h2 id={titleId}>Make {target.name} current?</h2>
    <p id={descriptionId}>{locked
      ? `${currentEvent.name} is still judging. Close judging before making ${target.name} current.`
      : currentEvent
        ? `Judges will sign in to ${target.name} once it replaces ${currentEvent.name} as the current event.`
        : `Judges will sign in to ${target.name} when it becomes current.`}</p>
    {locked && <p className="pr-make-current-lock" id={reasonId}>
      <Lock size={14} aria-hidden="true" /> Available once {currentEvent.name} is completed.
    </p>}
    {makeCurrent.error && <p role="alert" className="pr-error">{makeCurrent.error.message}</p>}
    <div className="pr-dialog-actions">
      <Button ref={cancel} type="button" variant="secondary" disabled={makeCurrent.isPending}
        onClick={() => dialog.current?.close()}>{currentEvent ? `Keep ${currentEvent.name}` : 'Cancel'}</Button>
      <Button type="button" disabled={locked || makeCurrent.isPending} aria-describedby={locked ? reasonId : undefined}
        onClick={() => makeCurrent.mutate(target.id, { onSuccess: () => dialog.current?.close() })}>
        {makeCurrent.isPending ? 'Making current…' : 'Make current'}
      </Button>
    </div>
  </dialog>
}

export function OrganizerFrame({ children, loading = 'control', loadingLabel = 'Loading' }: {
  children: (session: CurrentSession) => ReactNode
  loading?: LoadingLayout
  loadingLabel?: string
}) {
  const nav = useNavigate()
  const client = useQueryClient()
  const query = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const authorized = query.data?.user.role === 'ORGANIZER'
  const { eventId, cachedEvent, eventQuery, eventsQuery } = useOrganizerEvent(authorized)
  const freshness = useFrameFreshness(eventId && cachedEvent ? eventQuery.data ? eventQuery : eventsQuery : undefined)
  const revoke = useMutation({ mutationFn: () => logout(query.data!.csrfToken), onSuccess: () => {
    client.clear()
    void nav('/sign-in', { replace: true })
  } })
  if (query.isPending) return <LoadingPage withShell layout={loading} label={loadingLabel} />
  if (!query.data || query.error instanceof ApiError && [401, 403].includes(query.error.status)) {
    return <ReadingState title="Could not check your session" error={query.error} retry={() => void query.refetch()} />
  }
  if (!authorized) return <Navigate to="/judge" replace />

  return <OrganizerShell event={cachedEvent} events={eventsQuery.data} freshness={freshness.freshness}
    identity={<AccountMenu name={query.data.user.displayName} detail="Admin" signOut={() => revoke.mutate()}
      signOutPending={revoke.isPending} signOutError={revoke.isError} />}>
    <FreshnessProvider {...freshness}>{children(query.data)}</FreshnessProvider>
  </OrganizerShell>
}
