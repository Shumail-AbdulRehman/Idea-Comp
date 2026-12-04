import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Archive, ChevronDown } from 'lucide-react'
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
    { label: 'Criteria', path: '/criteria' },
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
  eventSwitcherPath?: string
  hideTabs?: boolean
  readOnly?: {
    completedDate: string
    currentEvent: { name: string; path: string }
  }
}

export function WorkspaceShell({
  basePath, workspace, event, logoUrl, edition, status, state, identity, children, eventSwitcherPath, hideTabs, readOnly,
}: WorkspaceShellProps) {
  const { pathname } = useLocation()
  // The legacy organizer routes keep their original navigation until they adopt an event base path.
  const legacyOrganizer = workspace === 'Organizer' && basePath === '/organizer' && !eventSwitcherPath
  const tabs = destinations[workspace].filter(({ path }) => !legacyOrganizer || path !== '/criteria')
  const currentTab = tabs.find(({ path }) => path && matchPath({ path: basePath + path, end: false }, pathname))
    ?? (matchPath({ path: basePath, end: false }, pathname) ? tabs[0] : undefined)
  const competitionStatus = status ?? (state && Object.hasOwn(legacyStatuses, state) ? legacyStatuses[state] : undefined)
  const chip = competitionStatus ? statusChips[competitionStatus] : { label: state, tone: 'neutral' as const }
  const statusLabel = competitionStatus === 'SETUP' && workspace === 'Organizer' && !legacyOrganizer ? 'Setup' : chip.label
  const switcherPath = workspace === 'Organizer' ? eventSwitcherPath : undefined
  const showTabs = !readOnly && !hideTabs
  const eventDetails = <>
    {logoUrl && <img src={logoUrl} alt="" width="28" height="28" referrerPolicy="no-referrer" />}
    <span><strong title={event}>{event}</strong>{edition && <small title={edition}>{edition}</small>}</span>
  </>

  return (
    <>
      <a className="pr-skip" href="#content">Skip to content</a>
      <header className="pr-shell-bar">
        <div className="pr-shell-row" data-event-switcher={switcherPath ? '' : undefined}>
          <Link to={basePath} className="pr-shell-brand">
            <span className="pr-shell-mark" aria-hidden="true"><i /><i /><i /></span>
            <span className="pr-shell-brand-name">PitchRank</span>
          </Link>
          {switcherPath ? (
            <Link to={switcherPath} className="pr-shell-event pr-shell-event-switcher" aria-label={`Switch event, current: ${event}`}>
              {eventDetails}
              <ChevronDown size={14} aria-hidden="true" />
            </Link>
          ) : <div className="pr-shell-event">{eventDetails}</div>}
          {showTabs && <nav aria-label={workspace + ' workspace'} className="pr-shell-tabs">
            {tabs.map(tab => (
              <Link
                key={tab.path}
                to={basePath + tab.path}
                aria-current={tab === currentTab ? 'page' : undefined}
                onFocus={event => {
                  const link = event.currentTarget
                  const strip = link.parentElement
                  if (strip && strip.scrollWidth > strip.clientWidth) link.scrollIntoView({ block: 'nearest', inline: 'nearest' })
                }}
              >
                {tab.label}
              </Link>
            ))}
          </nav>}
          <Badge className="pr-shell-status" role="status" tone={chip.tone} dot={competitionStatus === 'JUDGING'}>{statusLabel}</Badge>
          <div className="pr-shell-identity">{identity}</div>
        </div>
        {readOnly && <div className="pr-shell-readonly" role="note">
          <div><Archive size={16} aria-hidden="true" /><span><strong>{event}</strong> · Completed {readOnly.completedDate} · Read only</span></div>
          <Link to={readOnly.currentEvent.path}>Back to {readOnly.currentEvent.name}</Link>
        </div>}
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
