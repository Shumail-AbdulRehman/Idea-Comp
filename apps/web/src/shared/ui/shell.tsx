import { ClipboardList, LayoutDashboard, List, Trophy } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Badge } from './badge'
import { Button } from './button'

const navItems = [
  { label: 'Overview', path: '', Icon: LayoutDashboard },
  { label: 'Teams', path: '/teams', Icon: List },
  { label: 'My evaluations', path: '/evaluations', Icon: ClipboardList },
  { label: 'Leaderboard', path: '/leaderboard', Icon: Trophy },
]

interface ShellProps {
  basePath: string
  event: string
  logoUrl?: string | null
  state: string
  judge: { name: string; seat: number; panelSize: number }
  children: ReactNode
  signOut?: () => void
  signOutPending?: boolean
  signOutError?: boolean
}

export function Shell({ basePath, event, logoUrl, state, judge, children, signOut, signOutPending, signOutError }: ShellProps) {
  const initials = judge.name.split(/\s+/).slice(0, 2).map(name => name[0]).join('')
  return (
    <>
      <a className="pr-skip" href="#content">Skip to content</a>
      <div className="pr-layout">
        <aside className="pr-rail">
          <Link to={basePath} className="pr-brand">
            <span className="pr-mark" aria-hidden="true"><i /><i /><i /></span>
            PitchRank
          </Link>
          <nav aria-label="Judge workspace">
            {navItems.map(({ label, path, Icon }) => (
              <NavLink key={label} end={!path} to={basePath + path}>
                <Icon size={17} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="pr-profile">
            <span className="pr-avatar" aria-hidden="true">{initials}</span>
            <div><strong>{judge.name}</strong><small>Judge</small></div>
          </div>
        </aside>
        <div className="pr-workspace">
          <header className="pr-topbar">
            <div className="pr-event-brand">{logoUrl && <img src={logoUrl} alt="" width="28" height="28" referrerPolicy="no-referrer" />}<strong>{event}</strong></div>
            <div className="pr-topbar-status">
              <Badge tone={state === 'Judging in progress' ? 'good' : 'neutral'} dot>{state}</Badge>
            </div>
          </header>
          <main id="content" tabIndex={-1} className="pr-main">
            {children}
            {signOut && <footer>
              {signOutError && <p role="alert">Sign-out failed. Try again.</p>}
              <Button variant="quiet" onClick={signOut} disabled={signOutPending}>Sign out</Button>
            </footer>}
          </main>
        </div>
      </div>
    </>
  )
}
