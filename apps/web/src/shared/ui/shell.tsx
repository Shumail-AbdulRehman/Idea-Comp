import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Link, matchPath, useLocation } from 'react-router-dom'
import type { CompetitionStatus } from '@pitchrank/contracts'
import { Badge } from './badge'
import { Button } from './button'
import './shell.css'

const destinations = {
  Judge: [
    { label: 'Desk', path: '' },
    { label: 'Teams', path: '/teams' },
    { label: 'Leaderboard', path: '/leaderboard' },
  ],
  Organizer: [
    { label: 'Control room', path: '' },
    { label: 'Teams', path: '/teams' },
    { label: 'Judges', path: '/judges' },
    { label: 'Results', path: '/results' },
  ],
}

const statusChips = {
  SETUP: { label: 'Setting up', tone: 'neutral' },
  JUDGING: { label: 'Judging open', tone: 'live' },
  COMPLETED: { label: 'Judging closed', tone: 'ok' },
} as const

const legacyStatuses: Partial<Record<string, CompetitionStatus>> = {
  'Setting up': 'SETUP',
  'Judging in progress': 'JUDGING',
  'Judging open': 'JUDGING',
  'Judging completed': 'COMPLETED',
  'Judging closed': 'COMPLETED',
}

export type ShellEvent = {
  event: string
  logoUrl?: string | null
  edition?: string
} & ({ status: CompetitionStatus; state?: never } | { status?: never; state: string })

type SignOutProps = {
  signOut?: () => void
  signOutPending?: boolean
  signOutError?: boolean
}

type WorkspaceShellProps = ShellEvent & {
  basePath: string
  workspace: keyof typeof destinations
  identity: ReactNode
  children: ReactNode
}

export function WorkspaceShell({
  basePath, workspace, event, logoUrl, edition, status, state, identity, children,
}: WorkspaceShellProps) {
  const { pathname } = useLocation()
  const tabs = destinations[workspace]
  const currentTab = tabs.find(({ path }) => path && matchPath({ path: basePath + path, end: false }, pathname))
    ?? (matchPath({ path: basePath, end: false }, pathname) ? tabs[0] : undefined)
  const competitionStatus = status ?? (state && Object.hasOwn(legacyStatuses, state) ? legacyStatuses[state] : undefined)
  const chip = competitionStatus ? statusChips[competitionStatus] : { label: state, tone: 'neutral' as const }
  const eventEdition = edition ?? (event.trim().toUpperCase() === 'RIXON 26' ? 'Software entry' : undefined)

  return (
    <>
      <a className="pr-skip" href="#content">Skip to content</a>
      <header className="pr-shell-bar">
        <Link to={basePath} className="pr-shell-brand">
          <span className="pr-shell-mark" aria-hidden="true"><i /><i /><i /></span>
          PitchRank
        </Link>
        <div className="pr-shell-event">
          {logoUrl && <img src={logoUrl} alt="" width="28" height="28" referrerPolicy="no-referrer" />}
          <span><strong title={event}>{event}</strong>{eventEdition && <small>{eventEdition}</small>}</span>
        </div>
        <nav aria-label={workspace + ' workspace'} className="pr-shell-tabs">
          {tabs.map(tab => (
            <Link key={tab.path} to={basePath + tab.path} aria-current={tab === currentTab ? 'page' : undefined}>
              {tab.label}
            </Link>
          ))}
        </nav>
        <Badge className="pr-shell-status" role="status" tone={chip.tone} dot={competitionStatus === 'JUDGING'}>{chip.label}</Badge>
        {identity}
      </header>
      <main id="content" tabIndex={-1} className="pr-main pr-shell-main">{children}</main>
    </>
  )
}

function JudgeIdentity({
  judge, ...signOutProps
}: SignOutProps & { judge: ShellProps['judge'] }) {
  return <AccountMenu name={judge.name} detail={'Judge ' + judge.seat} {...signOutProps} />
}

/** The signed-in person in the top bar, with Sign out in a small menu. Shared by judges and organizers. */
export function AccountMenu({
  name: displayName, detail, signOut, signOutPending, signOutError,
}: SignOutProps & { name: string; detail: string }) {
  const summary = useRef<HTMLElement>(null)
  const name = <span className="pr-shell-person"><strong title={displayName}>{displayName}</strong><small title={detail}>{detail}</small></span>

  if (!signOut) return name

  return (
    <details
      className="pr-shell-account"
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
      }}
      onKeyDown={event => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.currentTarget.open = false
          summary.current?.focus()
        }
      }}
    >
      <summary ref={summary}>{name}</summary>
      <div className="pr-shell-account-panel">
        {signOutError && <p role="alert">Sign-out failed. Try again.</p>}
        <Button variant="quiet" onClick={signOut} disabled={signOutPending} aria-busy={signOutPending}>Sign out</Button>
      </div>
    </details>
  )
}

type ShellProps = ShellEvent & SignOutProps & {
  basePath: string
  judge: { name: string; seat: number; panelSize: number }
  children: ReactNode
}

export function Shell({ judge, signOut, signOutPending, signOutError, ...props }: ShellProps) {
  return <WorkspaceShell
    {...props}
    workspace="Judge"
    identity={<JudgeIdentity judge={judge} signOut={signOut} signOutPending={signOutPending} signOutError={signOutError} />}
  />
}
