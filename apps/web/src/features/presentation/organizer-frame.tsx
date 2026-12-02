import { ClipboardCheck, List, Users } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { currentSession, logout, sessionKey } from '../session/session-api'
import { ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { Button } from '../../shared/ui/button'
import { Badge } from '../../shared/ui/badge'

const nav = [
  ['/organizer', 'Presentation', ClipboardCheck],
  ['/organizer/teams', 'Teams', List],
  ['/organizer/judges', 'Judges', Users],
] as const

export function OrganizerShell({ event, state, logoUrl, children }: { event: string; state: string; logoUrl?: string | null; children: ReactNode }) {
  const { pathname } = useLocation()
  return <>
    <a className="pr-skip" href="#content">Skip to content</a>
    <div className="pr-layout">
      <aside className="pr-rail">
        <Link to="/organizer" className="pr-brand"><span className="pr-mark" aria-hidden="true"><i /><i /><i /></span>PitchRank</Link>
        <nav aria-label="Organizer workspace">{nav.map(([path, label, Icon]) =>
          <Link key={label} to={path} aria-current={pathname === path ? 'page' : undefined}><Icon size={17} aria-hidden="true" />{label}</Link>
        )}</nav>
      </aside>
      <div className="pr-workspace">
        <header className="pr-topbar"><div className="pr-event-brand">{logoUrl && <img src={logoUrl} alt="" width="28" height="28" referrerPolicy="no-referrer" />}<strong>{event}</strong></div><div className="pr-topbar-status"><Badge>Organizer</Badge><Badge tone="good" dot>{state}</Badge></div></header>
        <main className="pr-main" id="content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  </>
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
