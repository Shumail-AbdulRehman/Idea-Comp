import { useQuery } from '@tanstack/react-query'
import { ArrowRight, Check, ChevronLeft, Ellipsis, Info, LockKeyhole } from 'lucide-react'
import { useId, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { setupSchema } from '@pitchrank/contracts/configuration'
import type { LifecycleCommand, Presentation, PresenterCommand } from '@pitchrank/contracts/lifecycle'
import { request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { Menu } from '../../shared/ui/menu'
import { usePageFreshness } from '../../shared/ui/page-state'
import { Panel } from '../../shared/ui/panel'
import { RunOfShow, pitchLabel, type RunOfShowTeam } from '../../shared/ui/run-of-show'
import { Segmented } from '../../shared/ui/segmented'
import { Toast } from '../../shared/ui/toast'
import { nameInitials } from '../../shared/ui/utils'
import { eventPaths } from '../organizer-event/event-api'

export type PresentationCommand =
  | { type: 'presenter'; command: PresenterCommand }
  | { type: 'lifecycle'; command: LifecycleCommand }

type Team = Presentation['teams'][number]
type BallotRow = { team: Team; submittedBy: Set<string>; onStage: boolean; pitched: boolean }
type Action = 'jump' | 'close' | 'reopen'

function PitchNumber({ team }: { team: Pick<Team, 'pitchOrder'> }) {
  return <span className="pr-control-pitch">{pitchLabel(team.pitchOrder)}</span>
}

function Chase({ judges, rows, paused }: Pick<Presentation, 'judges'> & { rows: BallotRow[]; paused: Set<string> }) {
  const progress = judges.map(judge => ({
    judge,
    submitted: rows.filter(row => row.submittedBy.has(judge.id)).length,
    owed: rows.filter(row => row.pitched && !row.submittedBy.has(judge.id)),
  }))
  const behind = progress.filter(entry => entry.owed.length).sort((a, b) => b.owed.length - a.owed.length)
  const caughtUp = progress.filter(entry => !entry.owed.length)
  const owedCount = behind.reduce((sum, entry) => sum + entry.owed.length, 0)

  return <Panel className="pr-control-card" heading="Who to chase"
    action={owedCount > 0 && <Badge tone="warn">{owedCount} owed</Badge>}>
    <p className="pr-control-muted">Ballots owed for teams that already pitched</p>
    {behind.length ? <>
      <ul aria-label="Judges with owed ballots">
        {behind.map(({ judge, submitted, owed }) => <li key={judge.id} className="pr-control-chase">
          <span className="pr-control-avatar" aria-hidden="true">{nameInitials(judge.name)}</span>
          <div><strong>{judge.name}</strong><small>
            {paused.has(judge.id) && 'Sign-in paused · '}{submitted} of {rows.length} in
          </small></div>
          <ul className="pr-control-chase-teams" aria-label={`Teams owed by ${judge.name}`}>
            {owed.map(({ team }) => <li key={team.id}><PitchNumber team={team} /> {team.name}</li>)}
          </ul>
          <Badge tone="warn">{owed.length}</Badge>
        </li>)}
      </ul>
      {caughtUp.length > 0 && <p className="pr-control-caught-up">
        {caughtUp.map(({ judge }) => <span key={judge.id} title={judge.name} aria-label={judge.name} className="pr-control-avatar">{nameInitials(judge.name)}</span>)}
        {caughtUp.length} {caughtUp.length === 1 ? 'judge is' : 'judges are'} up to date
      </p>}
    </> : <p className="pr-control-caught-up">Every judge is up to date</p>}
  </Panel>
}

function BallotTally({ view, owed, upcoming, locked, canClose, onAction }: {
  view: Presentation
  owed: number
  upcoming: number
  locked: boolean
  canClose: boolean
  onAction: (action: Action) => void
}) {
  const hintId = useId()
  const outstanding = view.required - view.submitted
  const percent = (value: number) => `${100 * value / (view.required || 1)}%`
  return <Panel className="pr-control-card pr-control-ballots" aria-label="Ballots">
    <h2>Ballots in</h2>
    <p className="pr-control-tally"><strong>{view.submitted}</strong> of {view.required}</p>
    <div className="pr-control-tally-bar" role="img" aria-label={`${view.submitted} submitted, ${owed} owed`}>
      <span style={{ width: percent(view.submitted) }} /><span style={{ width: percent(owed) }} />
    </div>
    <dl className="pr-control-ballot-facts">
      <div><dt>Submitted</dt><dd>{view.submitted}</dd></div>
      <div><dt>Owed for pitched teams</dt><dd>{owed}</dd></div>
      <div><dt>Teams still to pitch</dt><dd>{upcoming}</dd></div>
    </dl>
    {view.status === 'COMPLETED' ? <>
      <Button asChild size="large"><Link to={eventPaths(view.competitionId).results}>View Results</Link></Button>
      <Button size="large" variant="secondary" disabled={locked} onClick={() => onAction('reopen')}>Reopen judging</Button>
    </> : <>
      <Button size="large" disabled={locked || !canClose} aria-describedby={hintId} onClick={() => onAction('close')}>
        Close judging{outstanding > 0 && ` · ${outstanding} ${outstanding === 1 ? 'ballot' : 'ballots'} to go`}
      </Button>
      <p className="pr-control-lock-reason" id={hintId}><Info size={15} aria-hidden="true" />
        Closing locks every score and publishes final results.
        {!canClose && (view.required ? ` It unlocks when all ${view.required} ballots are in.` : ' It requires at least one judge and one active team.')}
      </p>
    </>}
  </Panel>
}

function BallotMatrix({ judges, rows, inactiveCount }: { inactiveCount: number; judges: Presentation['judges']; rows: BallotRow[] }) {
  const [filter, setFilter] = useState<'all' | 'missing'>('all')
  const missing = rows.filter(row => row.submittedBy.size < judges.length)
  const visibleRows = filter === 'missing' ? missing : rows
  return <Panel className="pr-control-card pr-control-matrix" heading="Ballot matrix"
    action={<Segmented label="Filter ballot matrix" options={[{ value: 'all', label: 'All teams' }, { value: 'missing', label: 'Missing only ' + missing.length }]} value={filter} onChange={setFilter} />}>
    {visibleRows.length ? <>
      <ul className="pr-control-matrix-key" aria-label="Ballot status key">
        <li><span className="pr-control-ballot" data-status="submitted" aria-hidden="true"><Check size={12} /></span>Submitted</li>
        <li><span className="pr-control-ballot" data-status="owed" aria-hidden="true" />Owed</li>
        <li><span className="pr-control-ballot" data-status="not-yet" aria-hidden="true" />Not yet</li>
      </ul>
      <div className="pr-control-matrix-scroll" role="region" aria-label="Ballot matrix table" tabIndex={0}>
        <table style={{ '--matrix-judges': judges.length } as CSSProperties}>
          <thead><tr>
            <th scope="col">Team</th>
            {judges.map(judge => <th scope="col" key={judge.id} aria-label={judge.name} title={judge.name}>
              <span aria-hidden="true">{nameInitials(judge.name)}</span>
            </th>)}
            <th scope="col" aria-label="Ballots in">In</th>
          </tr></thead>
          <tbody>{visibleRows.map(({ team, submittedBy, onStage, pitched }) => <tr key={team.id} data-on-stage={onStage || undefined}>
            <th scope="row"><div className="pr-control-matrix-team">
              <PitchNumber team={team} /><span>{team.name}</span>{onStage && <Badge tone="live" dot>On stage</Badge>}
            </div></th>
            {judges.map(judge => {
              const received = submittedBy.has(judge.id)
              const status = received ? 'submitted' : pitched ? 'owed' : 'not-yet'
              return <td key={judge.id}>
                <span className="pr-control-ballot" data-status={status}>
                  {received && <Check size={14} aria-hidden="true" />}
                  <span className="sr-only">{received ? 'Submitted' : pitched ? 'Owed' : 'Not yet'}</span>
                </span>
              </td>
            })}
            <td className={judges.length > 0 && submittedBy.size === judges.length ? 'pr-control-ballot-complete' : undefined}>{submittedBy.size}/{judges.length}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </> : <p className="pr-control-muted">{filter === 'missing' ? 'No teams are missing ballots.' : 'Add teams to see their ballots here.'}</p>}
    {inactiveCount > 0 && <p className="pr-control-muted">{inactiveCount} inactive {inactiveCount === 1 ? 'team' : 'teams'} hidden</p>}
  </Panel>
}


function JumpList({ rows, judgeCount, disabled, onSelect }: {
  rows: BallotRow[]
  judgeCount: number
  disabled: boolean
  onSelect: (team: Team) => void
}) {
  const [search, setSearch] = useState('')
  const query = search.trim().toLocaleLowerCase()
  const matching = rows.filter(({ team }) => `${pitchLabel(team.pitchOrder)} ${team.name} ${team.project}`.toLocaleLowerCase().includes(query))
  return <>
    <label className="pr-field">Search pitch or team
      <input type="search" value={search} onChange={event => setSearch(event.target.value)} />
    </label>
    {matching.length ? <ul className="pr-control-jump-list">
      {matching.map(({ team, submittedBy, onStage }) => <li key={team.id}>
        <Button type="button" size="large" variant="secondary" disabled={disabled || onStage} onClick={() => onSelect(team)}>
          <PitchNumber team={team} /><span>{team.name}</span>
          <small>{submittedBy.size}/{judgeCount} in</small>
          {onStage && <Badge tone="live" dot>On stage</Badge>}
        </Button>
      </li>)}
    </ul> : <p className="pr-control-muted">No teams match your search.</p>}
  </>
}

export function PresentationPage({ view, send }: {
  view: Presentation
  send: (command: PresentationCommand) => Promise<Presentation | void>
}) {
  const [dialog, setDialog] = useState<Action>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const writePending = useRef(false)
  const previousHint = useId()
  const jumpHint = useId()
  const freshness = usePageFreshness()
  const offline = freshness?.state === 'reconnecting'
  const locked = busy || offline
  const open = view.status === 'JUDGING'
  const currentIndex = open ? view.teams.findIndex(team => team.id === view.currentTeamId) : -1
  const current = view.teams[currentIndex]
  const previous = view.teams[currentIndex - 1]
  const next = view.teams[currentIndex + 1]
  const totalJudges = view.judges.length
  const canClose = open && view.required > 0 && view.submitted === view.required
  const { data: roster } = useQuery({
    queryKey: ['presentation-roster', view.competitionId],
    queryFn: ({ signal }) => request('/organizer/setup/' + encodeURIComponent(view.competitionId), setupSchema, { signal }),
    retry: false, ...eventRefresh,
  })
  const paused = new Set(roster?.judges.filter(judge => !judge.active).map(judge => judge.id))
  const inactive = roster?.teams.filter(team => !team.active) ?? []
  const rows: BallotRow[] = view.teams.map((team, index) => ({
    team,
    submittedBy: new Set(team.ballots.filter(ballot => ballot.status === 'SUBMITTED').map(ballot => ballot.judgeId)),
    onStage: index === currentIndex,
    pitched: index < currentIndex,
  }))
  const owed = rows.reduce((total, row) => total + (row.pitched ? totalJudges - row.submittedBy.size : 0), 0)
  const teamHref = (team: Pick<Team, 'id'>) => eventPaths(view.competitionId).teams + '?team=' + encodeURIComponent(team.id)
  const runOfShow: RunOfShowTeam[] = rows.map(({ team, submittedBy, onStage, pitched }) => {
    const base = { pitchOrder: team.pitchOrder, href: teamHref(team), accessibleName: `${pitchLabel(team.pitchOrder)} ${team.name}` }
    const label = `${submittedBy.size}/${totalJudges}`
    if (onStage) return { ...base, label: 'Live', state: 'onstage' }
    if (totalJudges && submittedBy.size === totalJudges) return { ...base, label, state: 'complete' }
    if (pitched && totalJudges) return { ...base, label, state: 'partial', fraction: submittedBy.size / totalJudges }
    return { ...base, label: '', state: 'upcoming' }
  })
  for (const team of inactive) {
    if (view.teams.some(active => active.id === team.id || active.pitchOrder === team.pitchOrder)) continue
    runOfShow.push({ pitchOrder: team.pitchOrder, label: 'Off', state: 'inactive', href: teamHref(team),
      accessibleName: `${pitchLabel(team.pitchOrder)} ${team.name}, inactive` })
  }
  runOfShow.sort((a, b) => a.pitchOrder - b.pitchOrder)

  function openDialog(action: Action) {
    setError('')
    setDialog(action)
  }

  async function execute(command: PresentationCommand) {
    if (writePending.current || offline) return null
    writePending.current = true
    setBusy(true)
    setError('')
    try {
      return { updated: await send(command) }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The action could not be completed.')
      return null
    } finally {
      writePending.current = false
      setBusy(false)
    }
  }

  async function moveStage(command: PresenterCommand, expectedTeam?: Team) {
    setToast(null)
    const result = await execute({ type: 'presenter', command })
    if (!result) return
    setDialog(undefined)
    const { updated } = result
    const team = updated ? updated.teams.find(team => team.id === updated.currentTeamId) : expectedTeam
    if (team) setToast(team.name + ' is on stage. Judges see it within 4 seconds.')
    else if (command.action === 'select' && command.teamId === null) setToast('Stage cleared.')
  }

  async function confirm(action: 'close' | 'reopen') {
    if (action === 'close' ? !canClose : view.status !== 'COMPLETED') return
    if (await execute({ type: 'lifecycle', command: { action } })) setDialog(undefined)
  }

  const dialogTitle = { jump: 'Jump to a team', close: 'Close judging', reopen: 'Reopen judging' }
  return <div className="pr-control">
    {offline && <p className="pr-control-offline" role="status">Connection lost. Showing data from {freshness.seconds} seconds ago. Stage actions are paused.</p>}
    <section className="pr-control-stage" aria-label="Stage console">
      <div className="pr-control-stage-now" key={current?.id ?? 'clear'}>
        <h1>{current && <span>{pitchLabel(current.pitchOrder)}</span>}{current?.name ?? 'Stage is clear'}</h1>
        {current && <p className="pr-control-status">
          <Badge tone="live" dot>On stage</Badge><span>{current.project}</span><span>Pitch {current.pitchOrder} of {view.teams.length}</span>
        </p>}
      </div>
      {open && <div className="pr-control-stage-next" aria-busy={busy}>
        <p className="pr-control-stage-label">Up next</p>
        {next ? <p key={next.id} className="pr-control-stage-team"><PitchNumber team={next} />{next.name}</p>
          : <p>{current ? 'This is the final pitch.' : 'There are no teams in the pitch order.'}</p>}
        {next && <Button variant="live" size="large" disabled={locked} onClick={() => void moveStage({ action: 'next' }, next)}>
          Bring {next.name} on stage <ArrowRight size={16} aria-hidden="true" />
        </Button>}
        <div className="pr-control-stage-actions">
          <Button variant="ghost-on-dark" size="large" disabled={locked || !previous}
            aria-describedby={previous ? undefined : previousHint} onClick={() => void moveStage({ action: 'previous' }, previous)}>
            <ChevronLeft size={16} aria-hidden="true" />Previous
          </Button>
          <Button variant="ghost-on-dark" size="large" disabled={locked || !view.teams.length}
            aria-describedby={view.teams.length ? undefined : jumpHint} onClick={() => openDialog('jump')}>Jump to…</Button>
          <Menu trigger={<Ellipsis size={18} aria-hidden="true" />} align="end"
            triggerProps={{ variant: 'ghost-on-dark', size: 'large', 'aria-label': 'More stage actions', disabled: locked }}
            items={[{ id: 'clear', label: <><strong>Clear stage</strong><small>Nobody on stage, e.g. during a break</small></>,
              disabledReason: !current ? 'Stage already clear.' : undefined,
              onSelect: () => void moveStage({ action: 'select', teamId: null }) }]} />
        </div>
        {!previous && <p className="pr-control-stage-label" id={previousHint}>No previous pitch.</p>}
        {!view.teams.length && <p className="pr-control-stage-label" id={jumpHint}>Add teams to use Jump to.</p>}
      </div>}
    </section>
    {error && !dialog && <p role="alert" className="pr-error">{error}</p>}
    <RunOfShow teams={runOfShow} summary={`${view.teams.length} active ${view.teams.length === 1 ? 'team' : 'teams'}`} />
    <div className="pr-control-overview">
      <Chase judges={view.judges} rows={rows} paused={paused} />
      <BallotTally view={view} owed={owed} upcoming={rows.filter(row => !row.pitched && row.submittedBy.size < totalJudges).length}
        locked={locked} canClose={canClose} onAction={openDialog} />
    </div>
    <BallotMatrix judges={view.judges} rows={rows} inactiveCount={inactive.length} />
    {dialog && <Dialog title={dialogTitle[dialog]} pending={busy} onClose={() => setDialog(undefined)} actions={<>
      <Button type="button" size="large" variant="secondary" disabled={busy} onClick={() => setDialog(undefined)}>Cancel</Button>
      {dialog !== 'jump' && <Button type="button" size="large"
        disabled={locked || (dialog === 'close' ? !canClose : view.status !== 'COMPLETED')}
        onClick={() => void confirm(dialog)}>{busy ? 'Working…' : dialogTitle[dialog]}</Button>}
    </>}>
      {dialog === 'jump' ? <JumpList rows={rows} judgeCount={totalJudges} disabled={locked || !open}
        onSelect={team => void moveStage({ action: 'select', teamId: team.id }, team)} />
        : <p>{dialog === 'close' ? 'Closing locks every score and publishes final results.'
          : 'Presentation controls will be available again. Submitted evaluations stay final.'}</p>}
      {error && <p className="pr-error" role="alert">{error}</p>}
      {offline && <p><LockKeyhole size={14} aria-hidden="true" /> Waiting for the connection to return.</p>}
    </Dialog>}
    <Toast message={toast} onDismiss={() => setToast(null)} />
  </div>
}
