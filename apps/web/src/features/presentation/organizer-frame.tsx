import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { Button } from '../../shared/ui/button'
import { WorkspaceShell } from '../../shared/ui/shell'
import type { ShellEvent } from '../../shared/ui/shell'

export function OrganizerShell(props: ShellEvent & { children: ReactNode }) {
  return <WorkspaceShell
    {...props}
    workspace="Organizer"
    basePath="/organizer"
    identity={<span className="pr-shell-person"><strong>Organizer</strong><small title={props.event}>{props.event}</small></span>}
  />
}

export function OrganizerFrame({ children }: { children: (session: CurrentSession) => ReactNode }) {
  const nav = useNavigate()
  const client = useQueryClient()
  const query = useQuery({ queryKey: sessionKey, queryFn: currentSession, retry: false })
  const revoke = useMutation({ mutationFn: () => logout(query.data!.csrfToken), onSuccess: () => {
    client.clear()
    void nav('/sign-in', { replace: true })
  } })
  if (query.isPending) return <ReadingState title="Checking your session" />
  if (query.isError) return <ReadingState title="Could not check your session" error={query.error} retry={() => void query.refetch()} />
  if (query.data.user.role !== 'ORGANIZER') return <Navigate to="/judge" replace />
  return <>{children(query.data)}<footer className="pr-organizer-logout">
    {revoke.isError && <p role="alert">Sign-out failed. Try again.</p>}
    <Button variant="quiet" disabled={revoke.isPending} onClick={() => revoke.mutate()}>Sign out</Button>
  </footer></>
}
