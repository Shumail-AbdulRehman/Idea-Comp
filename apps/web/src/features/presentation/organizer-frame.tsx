import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import type { EventSummary } from '@pitchrank/contracts/events'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { eventPaths, organizerEventsPath, useMakeCurrent } from '../organizer-event/event-api'
import { AccountMenu, WorkspaceShell } from '../../shared/ui/shell'
import { Button } from '../../shared/ui/button'
import { LoadingPage } from '../../shared/ui/loading'
import type { LoadingLayout } from '../../shared/ui/loading'
import '../../shared/ui/ui.css'

interface OrganizerAccount {
  name: string
  csrfToken: string
  signOut: () => void
  signOutPending: boolean
  signOutError: boolean
}

// OrganizerFrame owns the session; each organizer page renders OrganizerShell, which reads it from here.
const OrganizerAccountContext = createContext<OrganizerAccount | null>(null)

type OrganizerShellProps = {
  children: ReactNode
  event?: EventSummary | null
  currentEvent?: EventSummary | null
}

export function OrganizerShell({ event, currentEvent, children }: OrganizerShellProps) {
  const account = useContext(OrganizerAccountContext)
  const identity = <AccountMenu
    name={account?.name ?? 'Organizer'}
    detail="Admin"
    signOut={account?.signOut}
    signOutPending={account?.signOutPending}
    signOutError={account?.signOutError}
  />

  if (!event) return <WorkspaceShell workspace="Organizer" eventsPath={organizerEventsPath} identity={identity}>
    {children}
  </WorkspaceShell>

  const paths = eventPaths(event.id)
  const tabs = [
    ...(event.isCurrent ? [{ label: 'Control room', path: paths.controlRoom }] : []),
    { label: 'Teams', path: paths.teams },
    { label: 'Judges', path: paths.judges },
    { label: 'Criteria', path: paths.criteria },
    { label: 'Results', path: paths.results },
  ]
  const action = !event.isCurrent && event.status === 'SETUP'
    ? <MakeCurrentAction key={event.id} target={event} currentEvent={currentEvent ?? undefined} csrfToken={account?.csrfToken ?? ''} />
    : undefined

  return <WorkspaceShell
    workspace="Organizer"
    eventsPath={organizerEventsPath}
    eventHeader={{ ...event, readOnly: !event.isCurrent && event.status === 'COMPLETED', tabs, action }}
    identity={identity}
  >{children}</WorkspaceShell>
}

function MakeCurrentAction({ target, currentEvent, csrfToken }: {
  target: EventSummary
  currentEvent?: EventSummary
  csrfToken: string
}) {
  const [open, setOpen] = useState(false)
  return <>
    <Button type="button" variant="secondary" onClick={() => setOpen(true)}>Make current</Button>
    {open && <MakeCurrentDialog target={target} currentEvent={currentEvent} csrfToken={csrfToken} onClose={() => setOpen(false)} />}
  </>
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
  const revoke = useMutation({ mutationFn: () => logout(query.data!.csrfToken), onSuccess: () => {
    client.clear()
    void nav('/sign-in', { replace: true })
  } })
  if (query.isPending) return <LoadingPage withShell layout={loading} label={loadingLabel} />
  if (query.isError) return <ReadingState title="Could not check your session" error={query.error} retry={() => void query.refetch()} />
  if (query.data.user.role !== 'ORGANIZER') return <Navigate to="/judge" replace />
  const account: OrganizerAccount = {
    name: query.data.user.displayName,
    csrfToken: query.data.csrfToken,
    signOut: () => revoke.mutate(),
    signOutPending: revoke.isPending,
    signOutError: revoke.isError,
  }
  return <OrganizerAccountContext.Provider value={account}>{children(query.data)}</OrganizerAccountContext.Provider>
}
