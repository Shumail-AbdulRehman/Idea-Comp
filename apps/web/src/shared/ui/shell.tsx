import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { CalendarDays, ChevronDown, LogOut } from 'lucide-react'
import { Link, matchPath, useLocation, useNavigate } from 'react-router-dom'
import type { CompetitionStatus } from '@pitchrank/contracts'
import { Badge } from './badge'
import { Menu } from './menu'
import './shell.css'

const stages = {
  SETUP: { label: 'Setup', tone: 'neutral' },
  JUDGING: { label: 'Judging', tone: 'live' },
  COMPLETED: { label: 'Closed', tone: 'neutral' },
} as const

const judgeContexts = {
  SETUP: 'Setting up',
  JUDGING: 'Judging open',
  COMPLETED: 'Judging closed',
}

type SignOutProps = {
  signOut?: () => void
  signOutPending?: boolean
  signOutError?: boolean
}

export type ShellTab = { label: string; href: string; count?: number | string; live?: boolean; nested?: boolean }
export type ShellFreshness = { state: 'live' } | { state: 'reconnecting'; seconds: number }
type SwitcherEvent = {
  name: string
  edition?: string | null
  stage: CompetitionStatus
  current: boolean
  href: string
}
type SwitcherProps = {
  label: string
  context?: string
  live?: boolean
  events?: readonly SwitcherEvent[]
  allEventsHref?: string
  logoUrl?: string | null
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
type OrganizerProps = {
  workspace: 'Organizer'
  eventsPath: string
  eventHeader?: OrganizerEventHeader
}
type JudgeProps = {
  workspace: 'Judge'
  basePath: string
  event: string
  logoUrl?: string | null
  edition?: string
  status: CompetitionStatus
}
type WorkspaceShellProps = {
  identity: ReactNode
  children: ReactNode
  switcher?: SwitcherProps
  tabs?: readonly ShellTab[]
  lifecycle?: CompetitionStatus
  freshness?: ShellFreshness
} & (OrganizerProps | JudgeProps)

function Brand({ path }: { path: string }) {
  return <Link to={path} className="pr-shell-brand" aria-label="PitchRank">
    <span className="pr-shell-mark" aria-hidden="true"><i /><i /><i /></span>
    <span className="pr-shell-brand-name">PitchRank</span>
  </Link>
}

function EventSwitcher({ label, context, live, events = [], allEventsHref, logoUrl }: SwitcherProps) {
  const navigate = useNavigate()
  const content = <>
    {live ? <span className="pr-shell-event-dot" aria-hidden="true" />
      : logoUrl ? <img src={logoUrl} alt="" width="18" height="18" referrerPolicy="no-referrer" />
      : <CalendarDays size={16} aria-hidden="true" />}
    <strong title={label}>{label}</strong>
    {context && <small>{context}</small>}
  </>
  if (!allEventsHref) return <div className="pr-shell-switcher">{content}</div>

  function go(href: string) { void navigate(href) }
  return <Menu trigger={<>{content}<ChevronDown size={14} aria-hidden="true" /></>}
    triggerProps={{ variant: 'secondary', className: 'pr-shell-switcher', 'aria-label': context ? label + ', ' + context : label }}
    items={[
      ...events.map(event => ({
        id: event.href,
        label: <span className="pr-shell-event-option">
          <span>
            <strong>{event.name}</strong>
            {(event.edition || event.current) && <small>{[event.edition, event.current && 'Current event'].filter(Boolean).join(' · ')}</small>}
          </span>
          <Badge tone={stages[event.stage].tone} dot={event.stage === 'JUDGING'}>{stages[event.stage].label}</Badge>
        </span>,
        onSelect: () => go(event.href),
      })),
      { id: 'all-events', label: 'All events', separator: events.length > 0, onSelect: () => go(allEventsHref) },
    ]} />
}

function revealTab(link: Element) {
  const strip = link.parentElement
  if (!strip || strip.scrollWidth <= strip.clientWidth) return
  const { left, right } = link.getBoundingClientRect()
  const bounds = strip.getBoundingClientRect()
  if (left < bounds.left) strip.scrollLeft += left - bounds.left
  if (right > bounds.right) strip.scrollLeft += right - bounds.right
}

function Lifecycle({ status }: { status: CompetitionStatus }) {
  const steps = Object.entries(stages)
  const active = steps.findIndex(([key]) => key === status)
  return <ol className="pr-shell-lifecycle" aria-label={`Event stage: ${stages[status].label}`}>
    {steps.map(([key, stage], index) => <li key={key} data-state={index < active ? 'done' : index === active ? 'now' : undefined}
      data-live={key === 'JUDGING' || undefined}>
      <i aria-hidden="true" />{stage.label}
    </li>)}
  </ol>
}

function TabRow({ workspace, tabs, lifecycle, freshness }: Pick<WorkspaceShellProps, 'workspace' | 'lifecycle' | 'freshness'> & {
  tabs: readonly ShellTab[]
}) {
  const { pathname } = useLocation()
  const strip = useRef<HTMLElement>(null)
  const id = useId()
  const active = tabs.find(tab => matchPath({ path: tab.href, end: true }, pathname))
    ?? tabs.reduce<ShellTab | undefined>((match, tab) => {
      if (tab.nested && matchPath({ path: tab.href, end: false }, pathname) && tab.href.length > (match?.href.length ?? 0)) return tab
      return match
    }, undefined)

  useLayoutEffect(() => {
    function revealCurrent() {
      const current = strip.current?.querySelector('[aria-current="page"]')
      if (current) revealTab(current)
    }
    revealCurrent()
    window.addEventListener('resize', revealCurrent)
    return () => window.removeEventListener('resize', revealCurrent)
  }, [pathname, active?.href])

  return <div className="pr-shell-tab-bar">
    <div className="pr-shell-row">
      <nav ref={strip} aria-label={workspace === 'Organizer' ? 'Event workspace' : 'Judge workspace'} className="pr-shell-tabs">
        {tabs.map((tab, index) => {
          const countId = tab.count !== undefined ? `${id}-count-${index}` : undefined
          return <Link key={tab.href} to={tab.href} aria-label={tab.label} aria-describedby={countId}
            aria-current={tab === active ? 'page' : undefined} onFocus={event => revealTab(event.currentTarget)}>
            {tab.live && <span className="pr-shell-tab-dot" aria-hidden="true" />}
            {tab.label}{countId && <span className="pr-shell-count" id={countId}>{tab.count}</span>}
          </Link>
        })}
      </nav>
      {lifecycle && <Lifecycle status={lifecycle} />}
      {freshness && <span className="pr-shell-fresh" data-state={freshness.state}>
        <i aria-hidden="true" />
        {freshness.state === 'live' ? 'Live · updated just now' : `Reconnecting · last update ${freshness.seconds} s ago`}
      </span>}
    </div>
  </div>
}

function inheritedNavigation(props: WorkspaceShellProps) {
  if (props.workspace === 'Judge') {
    return {
      switcher: { label: props.event, context: judgeContexts[props.status], logoUrl: props.logoUrl, live: props.status === 'JUDGING' },
      tabs: [
        { label: 'Desk', href: props.basePath, nested: true },
        { label: 'Teams', href: props.basePath + '/teams', nested: true },
        { label: 'Leaderboard', href: props.basePath + '/leaderboard' },
      ],
    }
  }
  const event = props.eventHeader
  return {
    switcher: {
      label: event?.name ?? 'All events',
      context: event ? event.readOnly ? 'Read only' : event.isCurrent ? 'Current event' : 'Not current' : undefined,
      live: event?.status === 'JUDGING',
      allEventsHref: props.eventsPath,
    },
    tabs: event?.tabs.map(tab => ({ label: tab.label, href: tab.path, live: event.status === 'JUDGING' && tab.label === 'Control room' })) ?? [],
    lifecycle: event?.status,
  }
}

export function WorkspaceShell(props: WorkspaceShellProps) {
  const fallback = inheritedNavigation(props)
  const switcher = props.switcher ?? fallback.switcher
  const tabs = props.tabs ?? fallback.tabs
  const path = props.workspace === 'Judge' ? props.basePath : props.eventsPath
  const legacyAction = props.workspace === 'Organizer' ? props.eventHeader?.action : undefined
  return <>
    <a className="pr-skip" href="#content">Skip to content</a>
    <header className="pr-shell-bar">
      <div className="pr-shell-row">
        <Brand path={path} />
        <span className="pr-shell-divider" aria-hidden="true" />
        <EventSwitcher {...switcher} />
        <div className="pr-shell-identity">{props.identity}</div>
      </div>
      {tabs.length > 0 && <TabRow workspace={props.workspace} tabs={tabs}
        lifecycle={props.lifecycle ?? fallback.lifecycle} freshness={props.freshness} />}
    </header>
    <main id="content" tabIndex={-1} className="pr-main pr-shell-main">
      {legacyAction && <div className="pr-event-action">{legacyAction}</div>}
      {props.children}
    </main>
  </>
}

export function AccountMenu({ name, detail, signOut, signOutPending, signOutError }: SignOutProps & { name: string; detail: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('')
  const person = <>
    <span className="pr-shell-avatar" aria-hidden="true">{initials}</span>
    <span className="pr-shell-person"><strong title={name}>{name}</strong><small>{detail}</small></span>
  </>
  if (!signOut) return <div className="pr-shell-account">{person}</div>

  return <div className="pr-shell-account-wrap">
    <Menu align="end" trigger={<>{person}<ChevronDown size={14} aria-hidden="true" /></>}
      triggerProps={{ variant: 'quiet', className: 'pr-shell-account', 'aria-label': `${name}, ${detail}`, 'aria-busy': signOutPending }}
      items={[{
        id: 'sign-out', label: <span className="pr-shell-sign-out"><LogOut size={16} aria-hidden="true" />Sign out</span>,
        onSelect: signOut, disabledReason: signOutPending ? 'Signing out…' : undefined,
      }]} />
    {signOutError && <p className="pr-shell-error" role="alert">Sign-out failed. Try again.</p>}
  </div>
}

type ShellProps = Omit<Extract<WorkspaceShellProps, { workspace: 'Judge' }>, 'workspace' | 'identity'> & SignOutProps & {
  judge: { name: string; seat: number; panelSize: number }
}

export function Shell({ judge, signOut, signOutPending, signOutError, ...props }: ShellProps) {
  return <WorkspaceShell {...props} workspace="Judge"
    identity={<AccountMenu name={judge.name} detail="Judge" {...{ signOut, signOutPending, signOutError }} />} />
}
