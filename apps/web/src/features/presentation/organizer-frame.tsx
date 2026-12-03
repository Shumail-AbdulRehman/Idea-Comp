import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { AccountMenu, WorkspaceShell } from '../../shared/ui/shell'
import type { ShellEvent } from '../../shared/ui/shell'
import { LoadingPage } from '../../shared/ui/loading'
import type { LoadingLayout } from '../../shared/ui/loading'

interface OrganizerAccount {
  name: string
  signOut: () => void
  signOutPending: boolean
  signOutError: boolean
}

// OrganizerFrame owns the session; each organizer page renders OrganizerShell, which reads it from here.
const OrganizerAccountContext = createContext<OrganizerAccount | null>(null)

export function OrganizerShell(props: ShellEvent & { children: ReactNode }) {
  const account = useContext(OrganizerAccountContext)
  return <WorkspaceShell
    {...props}
    workspace="Organizer"
    basePath="/organizer"
    identity={<AccountMenu
      name={account?.name ?? 'Organizer'}
      detail={account ? 'Organizer' : props.event}
      signOut={account?.signOut}
      signOutPending={account?.signOutPending}
      signOutError={account?.signOutError}
    />}
  />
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
