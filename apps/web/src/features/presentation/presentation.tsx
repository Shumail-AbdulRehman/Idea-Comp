import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Presentation, PresenterCommand, LifecycleCommand } from '@pitchrank/contracts/lifecycle'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'

type Command =
  | { type: 'presenter'; command: PresenterCommand }
  | { type: 'lifecycle'; command: LifecycleCommand }
const statusLabel = { NOT_STARTED: 'Not started', SUBMITTED: 'Submitted' }

export function PresentationPage({ view, send }: { view: Presentation; send: (command: Command) => Promise<void> }) {
  const [awaiting, setAwaiting] = useState(false)
  const [operation, setOperation] = useState<LifecycleCommand['action']>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  const currentIndex = view.teams.findIndex(team => team.id === view.currentTeamId)
  const current = view.teams[currentIndex]
  const outstanding = view.required - view.submitted
  const open = view.status === 'JUDGING'
  const canClose = open && view.judges.length === 3 && view.required > 0 && outstanding === 0
  const rows = view.teams.filter(team => !awaiting || team.ballots.some(ballot => ballot.status !== 'SUBMITTED'))
  const actionLabel = { start: 'Start judging', close: 'Close judging', reopen: 'Reopen judging' } as const
  const actionDescription = {
    start: 'The team roster, presentation order, judges, and official rubric will be locked.',
    close: 'All ballots are submitted. Closing will make the standings final.',
    reopen: 'Presentation controls will be available again. Submitted evaluations stay final.',
  }

  async function execute(command: Command) {
    if (busy) return false
    setBusy(true)
    setError('')
    try {
      await send(command)
      return true
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The action could not be completed.')
      return false
    } finally { setBusy(false) }
  }
  function confirmAction(next: NonNullable<typeof operation>) {
    setOperation(next)
    setError('')
    modal.current?.showModal()
  }
  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (operation && await execute({ type: 'lifecycle', command: { action: operation } })) modal.current?.close()
  }

  return <>
    <header className="pr-heading"><div><h1 className="pr-title">Presentation control</h1><p>Manage the stage and see which evaluations are outstanding.</p></div></header>
    <Panel className="pr-organizer-stage" aria-label="Current presenter">
      <div><Badge tone="stage" dot>{current ? 'Presenting now' : 'No presenter selected'}</Badge>
        <h2>{current?.name ?? 'Stage is clear'}</h2>{current && <p>{current.project}</p>}</div>
      <div className="pr-organizer-actions">
        <label className="pr-field">Select a team<select value={view.currentTeamId ?? ''} disabled={!open || busy}
          onChange={event => void execute({ type: 'presenter', command: { action: 'select', teamId: event.target.value || null } })}>
          <option value="">No presenter</option>{view.teams.map(team => <option key={team.id} value={team.id}>{String(team.pitchOrder).padStart(2, '0')} · {team.name}</option>)}
        </select></label>
        <div>
          <Button variant="stage" disabled={!open || busy || currentIndex <= 0} onClick={() => void execute({ type: 'presenter', command: { action: 'previous' } })}>Previous</Button>
          <Button variant="stage" disabled={!open || busy || currentIndex >= view.teams.length - 1} onClick={() => void execute({ type: 'presenter', command: { action: 'next' } })}>Next team</Button>
        </div>
      </div>
    </Panel>
    <div className="pr-organizer-overview">
      <Panel className="pr-organizer-summary" aria-labelledby="judge-progress">
        <h2 id="judge-progress">Submissions by judge</h2>
        {view.judges.map(judge => {
          const done = view.teams.filter(team => team.ballots.some(ballot => ballot.judgeId === judge.id && ballot.status === 'SUBMITTED')).length
          return <div key={judge.id} className="pr-organizer-bar">
            <p><span>{judge.name}</span><strong>{done} / {view.teams.length}</strong></p>
            <progress value={done} max={view.teams.length || 1} aria-label={'Submissions by ' + judge.name} />
          </div>
        })}
      </Panel>
      <Panel className="pr-organizer-summary">
        <h2>Judging session</h2>
        <strong className="pr-organizer-total">{view.submitted} / {view.required} ballots</strong>
        <p>{view.status === 'SETUP' ? 'Assign three judges and add teams before starting.' : outstanding ? outstanding + ' ballots are still needed before judging can close.' : 'Every team has all three ballots.'}</p>
        {view.status === 'SETUP' && <Button disabled={busy || view.judges.length !== 3 || view.teams.length === 0} onClick={() => confirmAction('start')}>Start judging</Button>}
        {open && <Button disabled={busy || !canClose} onClick={() => confirmAction('close')}>Close judging</Button>}
        {view.status === 'COMPLETED' && <Button disabled={busy} onClick={() => confirmAction('reopen')}>Reopen judging</Button>}
      </Panel>
    </div>
    {error && !operation && <p role="alert" className="pr-error">{error}</p>}
    <Panel className="pr-table-panel">
      <header className="pr-panel-heading"><h2>Submission matrix</h2><Button variant="quiet" aria-pressed={awaiting} onClick={() => setAwaiting(!awaiting)}>Show missing only</Button></header>
      {rows.length === 0 ? <p className="pr-state-note">{awaiting ? 'No teams are missing submissions.' : 'No teams have been added.'}</p> :
        <div className="pr-table-scroll"><table className="pr-data-table"><thead><tr><th scope="col">Team</th>
          {view.judges.map(judge => <th scope="col" key={judge.id}>{judge.name}</th>)}</tr></thead>
          <tbody>{rows.map(team => <tr key={team.id}>
            <th scope="row">{team.name}<small>{team.project}</small></th>
            {team.ballots.map(ballot => <td key={ballot.judgeId}>
              <Badge tone={ballot.status === 'SUBMITTED' ? 'good' : 'neutral'}>{statusLabel[ballot.status]}</Badge>
            </td>)}
          </tr>)}</tbody></table></div>}
    </Panel>
    <dialog ref={modal} className="pr-dialog" aria-labelledby="organizer-confirm-title" onClose={() => { setOperation(undefined); setError('') }}>
      <form onSubmit={event => void confirm(event)}>
        <h2 id="organizer-confirm-title">{operation && actionLabel[operation]}</h2>
        {operation && <p>{actionDescription[operation]}</p>}
        {error && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-dialog-actions"><Button variant="quiet" type="button" disabled={busy} onClick={() => modal.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Working…' : operation && actionLabel[operation]}</Button></div>
      </form>
    </dialog>
  </>
}
export type PresentationCommand = Command
