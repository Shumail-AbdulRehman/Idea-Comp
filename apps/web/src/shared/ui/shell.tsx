import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { CalendarDays, Lock } from 'lucide-react'
import { Link, NavLink, matchPath, useLocation } from 'react-router-dom'
import type { CompetitionStatus } from '@pitchrank/contracts'
import { Badge } from './badge'
import { Button } from './button'
import './shell.css'

const judgeTabs = [
  { label: 'Desk', path: '' },
  { label: 'Teams', path: '/teams' },
  { label: 'Leaderboard', path: '/leaderboard' },
]

const statusChips = {
  SETUP: { label: 'Setting up', tone: 'neutral' },
  JUDGING: { label: 'Judging open', tone: 'live' },
  COMPLETED: { label: 'Judging closed', tone: 'ok' },
} as const

type SignOutProps = {
  signOut?: () => void
  signOutPending?: boolean
  signOutError?: boolean
}

type OrganizerEventHeader = {
  name: string
  edition?: string | null
  status: CompetitionStatus
  isCurrent: boolean
  readOnly: boolean
  action?: ReactNode
  tabs: { label: string; path: string }[]
}

type WorkspaceShellProps = {
  identity: ReactNode
  children: ReactNode
} & ({
  workspace: 'Organizer'
  eventsPath: string
  eventHeader?: OrganizerEventHeader
} | {
  workspace: 'Judge'
  basePath: string
  event: string
  logoUrl?: string | null
  edition?: string
  status: CompetitionStatus
})

function Brand({ path }: { path: string }) {
  return <Link to={path} className="pr-shell-brand">
    <span className="pr-shell-mark" aria-hidden="true"><i /><i /><i /></span>
    <span className="pr-shell-brand-name">PitchRank</span>
  </Link>
}

function EventStatus({ status, organizer = false }: { status: CompetitionStatus; organizer?: boolean }) {
  const chip = statusChips[status]
  return <Badge className="pr-shell-status" role="status" tone={chip.tone} dot={status === 'JUDGING'}>
    {organizer && status === 'SETUP' ? 'Setup' : chip.label}
  </Badge>
}

function revealTab(link: Element) {
  const strip = link.parentElement
  if (!strip || strip.scrollWidth <= strip.clientWidth) return
  const { left, right } = link.getBoundingClientRect()
  const bounds = strip.getBoundingClientRect()
  if (left < bounds.left) strip.scrollLeft += left - bounds.left
  if (right > bounds.right) strip.scrollLeft += right - bounds.right
}

function EventNavigation({ eventsPath, event }: { eventsPath: string; event: OrganizerEventHeader }) {
  const { pathname } = useLocation()
  const tabs = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const current = tabs.current?.querySelector('[aria-current="page"]')
    if (current) revealTab(current)
  }, [pathname])

  return <>
    <div className="pr-event-header">
      <div className="pr-organizer-measure">
        <nav className="pr-event-crumbs" aria-label="Breadcrumb">
          <Link to={eventsPath}>Events</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{event.name}</span>
        </nav>
        <div className="pr-event-title-row">
          <div className="pr-event-title">
            <strong>{event.name}</strong>
            {event.edition && <span className="pr-event-edition">{event.edition}</span>}
            <div className="pr-event-state">
              <EventStatus status={event.status} organizer />
              {event.isCurrent && <Badge>Current event</Badge>}
              {event.readOnly && <Badge><Lock size={13} aria-hidden="true" /> Read only</Badge>}
            </div>
          </div>
          {event.action && <div className="pr-event-action">{event.action}</div>}
        </div>
      </div>
    </div>
    <div className="pr-event-tab-bar">
      <nav ref={tabs} aria-label="Event workspace" className="pr-organizer-measure pr-shell-tabs pr-event-tabs">
        {event.tabs.map(tab => <NavLink end key={tab.path} to={tab.path} onFocus={event => revealTab(event.currentTarget)}>
          {tab.label}
        </NavLink>)}
      </nav>
    </div>
  </>
}

function JudgeBar({ basePath, event, logoUrl, edition, status, identity }: Extract<WorkspaceShellProps, { workspace: 'Judge' }>) {
  const { pathname } = useLocation()
  const currentTab = judgeTabs.find(({ path }) => path && matchPath({ path: basePath + path, end: false }, pathname))
    ?? (matchPath({ path: basePath, end: false }, pathname) ? judgeTabs[0] : undefined)
  return <header className="pr-shell-bar">
    <div className="pr-shell-row">
      <Brand path={basePath} />
      <div className="pr-shell-event">
        {logoUrl && <img src={logoUrl} alt="" width="28" height="28" referrerPolicy="no-referrer" />}
        <span><strong title={event}>{event}</strong>{edition && <small title={edition}>{edition}</small>}</span>
      </div>
      <nav aria-label="Judge workspace" className="pr-shell-tabs">
        {judgeTabs.map(tab => <Link key={tab.path} to={basePath + tab.path}
          aria-current={tab === currentTab ? 'page' : undefined}
          onFocus={event => {
            const link = event.currentTarget
            const strip = link.parentElement
            if (strip && strip.scrollWidth > strip.clientWidth) link.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          }}>
          {tab.label}
        </Link>)}
      </nav>
      <EventStatus status={status} />
      <div className="pr-shell-identity">{identity}</div>
    </div>
  </header>
}

export function WorkspaceShell(props: WorkspaceShellProps) {
  const { pathname } = useLocation()
  const eventsActive = props.workspace === 'Organizer' && !!matchPath(props.eventsPath, pathname)
  return <>
    <a className="pr-skip" href="#content">Skip to content</a>
    {props.workspace === 'Judge' ? <JudgeBar {...props} /> : <>
      <header className="pr-shell-bar pr-organizer-bar">
        <div className="pr-organizer-measure pr-organizer-row">
          <Brand path={props.eventsPath} />
          <nav aria-label="Organizer workspace" className="pr-organizer-tabs">
            <Button asChild variant={eventsActive ? 'primary' : 'secondary'}>
              <NavLink end to={props.eventsPath}><CalendarDays size={16} aria-hidden="true" /><span>Events</span></NavLink>
            </Button>
          </nav>
          <div className="pr-shell-identity">{props.identity}</div>
        </div>
      </header>
      {props.eventHeader && <EventNavigation eventsPath={props.eventsPath} event={props.eventHeader} />}
    </>}
    <main id="content" tabIndex={-1} className="pr-main pr-shell-main">{props.children}</main>
  </>
}

function JudgeIdentity({
  judge, ...signOutProps
}: SignOutProps & { judge: ShellProps['judge'] }) {
  return <AccountMenu name={judge.name} detail="Judge" {...signOutProps} />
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

type ShellProps = Omit<Extract<WorkspaceShellProps, { workspace: 'Judge' }>, 'workspace' | 'identity'> & SignOutProps & {
  judge: { name: string; seat: number; panelSize: number }
}

export function Shell({ judge, signOut, signOutPending, signOutError, ...props }: ShellProps) {
  return <WorkspaceShell
    {...props}
    workspace="Judge"
    identity={<JudgeIdentity judge={judge} signOut={signOut} signOutPending={signOutPending} signOutError={signOutError} />}
  />
}
