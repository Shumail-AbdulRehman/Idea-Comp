import { ArrowRight, Check, ChevronLeft, LockKeyhole } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { LifecycleCommand, Presentation, PresenterCommand } from '@pitchrank/contracts/lifecycle'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { nameInitials } from '../../shared/ui/utils'
import { Segmented } from '../../shared/ui/segmented'
import { Toast } from '../../shared/ui/toast'
import { eventPaths } from '../organizer-event/event-api'

type Command =
  | { type: 'presenter'; command: PresenterCommand }
  | { type: 'lifecycle'; command: LifecycleCommand }

type Team = Presentation['teams'][number]
type BallotRow = { team: Team; submittedBy: Set<string>; onStage: boolean; pitched: boolean }
type Dialog = LifecycleCommand['action'] | 'jump'

const actionLabel = { start: 'Start judging', close: 'Close judging', reopen: 'Reopen judging', jump: 'Jump to a team' }
const actionDescription = {
  start: 'Judges can begin scoring. Criterion order and point values will be locked.',
  close: 'All ballots are submitted. Closing judging makes the standings final and opens Results.',
  reopen: 'Presentation controls will be available again. Submitted evaluations stay final.',
}
const matrixFilters = [
  { value: 'all', label: 'All teams' },
  { value: 'missing', label: 'Missing only' },
] as const

function formatPitch(order: number) {
  return String(order).padStart(2, '0')
}

function PitchNumber({ team }: { team: Team }) {
  return <span className="pr-control-pitch">{formatPitch(team.pitchOrder)}</span>
}

function JudgeProgress({ judges, rows }: Pick<Presentation, 'judges'> & { rows: BallotRow[] }) {
  const scrollable = judges.length > 8
  return <Panel className="pr-control-card" heading="Judges">
    {judges.length === 0 && <p className="pr-control-muted">Assign judges to track their ballots here.</p>}
    <ul className="pr-control-judge-list" data-scrollable={scrollable || undefined}
      tabIndex={scrollable ? 0 : undefined} aria-label="Judge ballot progress">
      {judges.map(judge => {
        const done = rows.filter(row => row.submittedBy.has(judge.id)).length
        const owed = rows.filter(row => row.pitched && !row.submittedBy.has(judge.id))
        return <li key={judge.id} className="pr-control-judge">
          <strong className="pr-control-judge-name">{judge.name}</strong>
          <progress className="pr-control-meter" value={done} max={rows.length || 1}
            aria-label={'Submissions by ' + judge.name} />
          <span className="pr-control-judge-total"><strong>{done}</strong>/{rows.length}</span>
          <Badge className="pr-control-judge-flag" tone={owed.length ? 'warn' : 'ok'}
            title={owed.length ? 'Pitches ' + owed.map(({ team }) => formatPitch(team.pitchOrder)).join(', ') : undefined}>
            {owed.length ? 'Owes ' + owed.length : 'Up to date'}
          </Badge>
        </li>
      })}
    </ul>
  </Panel>
}

function BallotMatrix({ judges, rows }: { judges: Presentation['judges']; rows: BallotRow[] }) {
  const [filter, setFilter] = useState<'all' | 'missing'>('all')
  const visibleRows = filter === 'missing' ? rows.filter(row => row.submittedBy.size < judges.length) : rows
  return <Panel className="pr-control-card pr-control-matrix" heading="Ballot matrix"
    action={<Segmented label="Filter ballot matrix" options={matrixFilters} value={filter} onChange={setFilter} />}>
    {visibleRows.length ? <>
      <ul className="pr-control-matrix-key" aria-label="Ballot status key">
        <li><span className="pr-control-ballot" data-status="submitted" aria-hidden="true"><Check size={12} /></span>Submitted</li>
        <li><span className="pr-control-ballot" data-status="owed" aria-hidden="true" />Owed</li>
        <li><span className="pr-control-ballot" data-status="not-yet" aria-hidden="true" />Not yet</li>
      </ul>
      <div className="pr-control-matrix-scroll" role="region" aria-label="Ballot matrix table" tabIndex={0}>
        <table style={{ '--matrix-judges': judges.length } as CSSProperties}>
          <thead><tr>
            <th scope="col">Pitch</th>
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
  </Panel>
}

export function PresentationPage({ view, send }: { view: Presentation; send: (command: Command) => Promise<Presentation | void> }) {
  const [dialog, setDialog] = useState<Dialog>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const modal = useRef<HTMLDialogElement>(null)
  const lockReasonId = useId()
  const previousHintId = useId()
  const clearHintId = useId()
  const jumpHintId = useId()
  const dialogTitleId = useId()
  const dialogDescriptionId = useId()
  const open = view.status === 'JUDGING'
  const setup = view.status === 'SETUP'
  const currentIndex = open ? view.teams.findIndex(team => team.id === view.currentTeamId) : -1
  const current = view.teams[currentIndex]
  const previous = view.teams[currentIndex - 1]
  const next = view.teams[currentIndex + 1]
  const outstanding = view.required - view.submitted
  const hasPanelAndTeams = view.judges.length > 0 && view.teams.length > 0
  const canClose = open && hasPanelAndTeams && view.required > 0 && outstanding === 0
  const canConfirm = { start: setup, close: canClose, reopen: view.status === 'COMPLETED' }
  const rows: BallotRow[] = view.teams.map((team, index) => ({
    team,
    submittedBy: new Set(team.ballots.filter(ballot => ballot.status === 'SUBMITTED').map(ballot => ballot.judgeId)),
    onStage: index === currentIndex,
    pitched: index < currentIndex,
  }))
  const waitingToPitch = rows.filter(row => !row.pitched && row.submittedBy.size < view.judges.length).length

  async function execute(command: Command) {
    if (busy) return null
    setBusy(true)
    setError('')
    try {
      return { updated: await send(command) }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The action could not be completed.')
      return null
    } finally {
      setBusy(false)
    }
  }

  async function moveStage(command: PresenterCommand, expectedTeam?: Team) {
    setToast(null)
    const result = await execute({ type: 'presenter', command })
    if (!result) return
    if (dialog === 'jump') modal.current?.close()
    const { updated } = result
    const team = updated ? updated.teams.find(team => team.id === updated.currentTeamId) : expectedTeam
    if (team) setToast(team.name + ' is on stage. Judges see it within 4 seconds.')
  }

  function showDialog(action: Dialog) {
    setDialog(action)
    setError('')
    modal.current?.showModal()
  }

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!dialog || dialog === 'jump' || !canConfirm[dialog]) return
    if (await execute({ type: 'lifecycle', command: { action: dialog } })) modal.current?.close()
  }

  return <>
    <PageHead title="Control room" help="Run the stage and track submitted ballots."
      action={setup
        ? <Button size="large" disabled={busy} onClick={() => showDialog('start')}>Start judging</Button>
        : view.status === 'COMPLETED'
          ? <Button size="large" asChild><Link to={eventPaths(view.competitionId).results}>
            View Results <ArrowRight size={16} aria-hidden="true" />
          </Link></Button>
          : undefined} />
    <Panel className="pr-control-stage" data-open={open || undefined} padded={false} aria-label="Stage console">
      <div className="pr-control-stage-now">
        {current && <p className="pr-control-stage-cue"><span aria-hidden="true" />On stage · Pitch {formatPitch(current.pitchOrder)} of {view.teams.length}</p>}
        <div key={current?.id} className="pr-control-stage-presenter">
          <h2>{current?.name ?? 'Stage is clear'}</h2>
          {current && <p>{current.project}</p>}
        </div>
      </div>
      {open && <div className="pr-control-stage-next" aria-busy={busy}>
        <p className="pr-control-stage-label">Next up</p>
        {next ? <>
          <p className="pr-control-stage-team"><PitchNumber team={next} />{next.name}</p>
          <Button variant={canClose ? 'ghost-on-dark' : 'live'} size="large" disabled={busy}
            onClick={() => void moveStage({ action: 'next' }, next)}>
            Bring {next.name} on stage <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </> : <p>{current ? 'This is the final pitch.' : 'There are no teams in the pitch order.'}</p>}
        <div className="pr-control-stage-actions">
          <div>
            <Button variant="ghost-on-dark" disabled={busy || !previous} aria-describedby={previous ? undefined : previousHintId}
              onClick={() => void moveStage({ action: 'previous' }, previous)}><ChevronLeft size={16} aria-hidden="true" />Previous</Button>
            {!previous && <p id={previousHintId}>No previous pitch.</p>}
          </div>
          <div>
            <Button variant="ghost-on-dark" disabled={busy || !current} aria-describedby={current ? undefined : clearHintId}
              onClick={() => void moveStage({ action: 'select', teamId: null })}>Clear stage</Button>
            {!current && <p id={clearHintId}>Stage already clear.</p>}
          </div>
          <div>
            <Button variant="ghost-on-dark" disabled={busy || !view.teams.length} aria-describedby={view.teams.length ? undefined : jumpHintId}
              onClick={() => showDialog('jump')}>Jump to…</Button>
            {!view.teams.length && <p id={jumpHintId}>No teams in the order.</p>}
          </div>
        </div>
        {busy && !dialog && <p role="status" className="pr-control-stage-label">Updating the stage…</p>}
      </div>}
    </Panel>
    {error && !dialog && <p role="alert" className="pr-control-error">{error}</p>}
    <div className="pr-control-overview">
      <Panel className="pr-control-card pr-control-ballots" aria-label="Ballot progress">
        <h2><strong>{view.submitted}</strong> of {view.required} ballots in</h2>
        <progress className="pr-control-meter" value={view.submitted} max={view.required || 1}
          aria-label="Event ballots submitted" />
        {setup && <p className="pr-control-muted">Add at least one judge, one active team and one criterion to start judging.</p>}
        {open && <>
          <Button variant={canClose ? 'primary' : 'secondary'} size="large" disabled={busy || !canClose}
            aria-describedby={canClose ? undefined : lockReasonId} onClick={() => showDialog('close')}>Close judging</Button>
          {canClose ? <p className="pr-control-muted">Closing makes the standings final and opens Results.</p>
            : <p className="pr-control-lock-reason" id={lockReasonId}><LockKeyhole size={14} aria-hidden="true" />
              {!hasPanelAndTeams ? 'Closing requires at least one judge and one active team.'
                : `${outstanding} ${outstanding === 1 ? 'ballot is' : 'ballots are'} still missing. ${current && waitingToPitch > 0
                  ? waitingToPitch + (waitingToPitch === 1 ? ' team hasn’t' : ' teams haven’t') + ' finished pitching.'
                  : 'Every judge must submit for every active team.'}`}
            </p>}
        </>}
        {view.status === 'COMPLETED' && <>
          <p className="pr-control-muted">Judging closed. The final standings are available in Results.</p>
          <Button variant="secondary" disabled={busy} onClick={() => showDialog('reopen')}>Reopen judging</Button>
        </>}
      </Panel>
      <JudgeProgress judges={view.judges} rows={rows} />
    </div>
    <BallotMatrix judges={view.judges} rows={rows} />
    <dialog ref={modal} className="pr-control-dialog" aria-labelledby={dialogTitleId}
      aria-describedby={dialog && dialog !== 'jump' ? dialogDescriptionId : undefined}
      onCancel={event => { if (busy) event.preventDefault() }}
      onClose={() => { setDialog(undefined); setError('') }}>
      <form onSubmit={event => void confirm(event)}>
        <h2 id={dialogTitleId}>{dialog && actionLabel[dialog]}</h2>
        {dialog === 'jump' ? <ul className="pr-control-jump-list">
          {view.teams.map(team => <li key={team.id}>
            <Button type="button" variant="secondary" disabled={busy || !open || team.id === current?.id}
              onClick={() => void moveStage({ action: 'select', teamId: team.id }, team)}>
              <PitchNumber team={team} /><span>{team.name}</span>
              {team.id === current?.id && <Badge tone="live" dot>On stage</Badge>}
            </Button>
          </li>)}
        </ul> : dialog && <p id={dialogDescriptionId}>{actionDescription[dialog]}</p>}
        {error && dialog && <p className="pr-control-error" role="alert">{error}</p>}
        {dialog === 'jump' && !open && <p>Open judging to use the stage controls.</p>}
        {dialog && dialog !== 'jump' && !canConfirm[dialog] && <p>This action is unavailable because the judging status or ballot count changed.</p>}
        <div className="pr-control-dialog-actions">
          {busy && dialog === 'jump' && <p role="status">Updating the stage…</p>}
          <Button variant="quiet" type="button" disabled={busy} autoFocus onClick={() => modal.current?.close()}>Cancel</Button>
          {dialog && dialog !== 'jump' && <Button type="submit" disabled={busy || !canConfirm[dialog]}>{busy ? 'Working…' : actionLabel[dialog]}</Button>}
        </div>
      </form>
    </dialog>
    <Toast message={toast} onDismiss={() => setToast(null)} />
  </>
}

export type PresentationCommand = Command
