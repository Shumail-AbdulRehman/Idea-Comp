import { useId, useRef, useState, type FormEvent } from 'react'
import { Copy, Ellipsis, Plus } from 'lucide-react'
import { judgeChanges, judgeInput, type Setup } from '@pitchrank/contracts/configuration'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { MAX_PANEL_SIZE } from '@pitchrank/contracts/ranking'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { Menu } from '../../shared/ui/menu'
import { PageHead } from '../../shared/ui/page-head'
import { Panel } from '../../shared/ui/panel'
import { Toast } from '../../shared/ui/toast'
import { nameInitials } from '../../shared/ui/utils'
import { RosterConfirmation, type Confirmation } from './roster-overlays'
import { RosterProgress } from './roster-team-row'
import { TeamField } from './team-registration-fields'
import type { Update } from './setup'

type Judge = Setup['judges'][number]
type Editor = { mode: 'add' } | { mode: 'rename' | 'reset'; judge: Judge }

function Credentials({ name, loginId, password, onClose }: {
  name: string
  loginId?: string
  password: string
  onClose: () => void
}) {
  const [feedback, setFeedback] = useState('')
  return <Dialog title={`Share these with ${name}`} onClose={onClose} actions={<>
    {loginId && <Button type="button" size="large" variant="secondary" onClick={async () => {
      try {
        await navigator.clipboard.writeText(`Sign-in ID: ${loginId}\nPassword: ${password}`)
        setFeedback('Copied')
      } catch {
        setFeedback('Select the credentials to copy them.')
      }
    }}>Copy both</Button>}
    <Button type="button" size="large" onClick={onClose}>Done</Button>
  </>}>
    <p>Share these privately. The password is shown only here.</p>
    <dl className="pr-roster-credentials">
      <div><dt>Sign-in ID</dt><dd>{loginId ?? 'Copy the ID from Judges.'}</dd></div>
      <div><dt>Password</dt><dd>{password}</dd></div>
    </dl>
    {feedback && <p role="status">{feedback}</p>}
  </Dialog>
}

function JudgeEditor({ editor, judges, update, onClose }: {
  editor: Editor
  judges: Judge[]
  update: Update
  onClose: () => void
}) {
  const formId = useId()
  const [error, setError] = useState('')
  const [field, setField] = useState<'displayName' | 'password'>()
  const [busy, setBusy] = useState(false)
  const [credentials, setCredentials] = useState<{ name: string; loginId?: string; password: string }>()
  const judge = 'judge' in editor ? editor.judge : undefined
  const reset = editor.mode === 'reset'
  const label = reset ? 'Reset password' : judge ? 'Save judge details' : 'Add judge'
  const title = reset ? 'Reset password for ' + judge?.displayName : judge ? 'Rename ' + judge.displayName : 'Add judge'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const input = new FormData(form)
    const displayName = String(input.get('displayName') ?? '').trim()
    const password = String(input.get('password') ?? '')
    const parsed = judge ? judgeChanges.safeParse(reset ? { password } : { displayName })
      : judgeInput.safeParse({ displayName, password })
    if (!parsed.success) {
      const invalid = parsed.error.issues[0]?.path[0] === 'password' ? 'password' : 'displayName'
      setField(invalid)
      setError(invalid === 'password' ? 'Use a password of at least 12 characters and at most 72 bytes.' : 'Enter the judge’s name.')
      const control = form.elements.namedItem(invalid)
      if (control instanceof HTMLInputElement) control.focus()
      return
    }
    setError('')
    setField(undefined)
    setBusy(true)
    try {
      const next = await update(judge ? '/judges/' + judge.id : '/judges', judge ? 'PATCH' : 'POST', parsed.data)
      if (judge) onClose()
      else {
        const existing = new Set(judges.map(option => option.id))
        const added = next?.judges.filter(option => option.displayName === displayName && !existing.has(option.id)) ?? []
        setCredentials({ name: displayName, loginId: added.length === 1 ? added[0]?.loginId ?? undefined : undefined, password })
      }
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not save the judge.') }
    finally { setBusy(false) }
  }

  if (credentials) return <Credentials {...credentials} onClose={onClose} />
  return <Dialog title={title} pending={busy} onClose={onClose} actions={<>
    <Button type="button" size="large" variant="secondary" disabled={busy} onClick={onClose}>Cancel</Button>
    <Button type="submit" size="large" form={formId} disabled={busy}>{busy ? 'Saving…' : label}</Button>
  </>}>
    <form id={formId} aria-label={reset ? 'Reset password' : judge ? 'Edit ' + judge.displayName : 'New judge'}
      className="pr-roster-dialog-fields" noValidate onChange={event => {
        if (event.target instanceof HTMLInputElement && event.target.name === field) {
          setField(undefined)
          setError('')
        }
      }} onSubmit={event => void submit(event)}>
      {reset && <p>Changing this judge’s password will sign them out.</p>}
      {!reset && <TeamField label="Judge name" name="displayName" value={judge?.displayName} required limit={100}
        error={field === 'displayName' ? error : undefined} disabled={busy} />}
      {(!judge || reset) && <TeamField label={reset ? 'New password' : 'Password'} name="password"
        type="password" autoComplete="new-password" hint="Use at least 12 characters." required limit={72}
        error={field === 'password' ? error : undefined} disabled={busy} />}
      {error && !field && <p role="alert" className="pr-error">{error}</p>}
    </form>
  </Dialog>
}

function JudgeLoginId({ loginId, onCopy }: { loginId: string; onCopy: () => void }) {
  const [showId, setShowId] = useState(false)
  return <div className="pr-judge-login-id">
    <code>{showId ? loginId : 'PR-••••••••' + loginId.slice(-4)}</code>
    <Button variant="quiet" type="button" aria-label="Copy judge ID" className="pr-roster-icon" onClick={async () => {
      try { await navigator.clipboard.writeText(loginId); onCopy() } catch { setShowId(true) }
    }}><Copy size={16} aria-hidden="true" /></Button>
  </div>
}

export function JudgesPage({ data, update, presentation }: {
  data: Setup
  update: Update
  presentation?: Presentation
}) {
  const addTrigger = useRef<HTMLButtonElement>(null)
  const [editor, setEditor] = useState<Editor>()
  const [confirm, setConfirm] = useState<Confirmation>()
  const [copied, setCopied] = useState(false)
  const status = data.competition.status
  const editable = status !== 'COMPLETED'
  const teamCount = data.teams.filter(team => team.active).length
  const full = data.judges.length >= MAX_PANEL_SIZE
  const currentIndex = presentation?.teams.findIndex(team => team.id === presentation.currentTeamId) ?? -1
  const pitched = currentIndex > 0 ? presentation?.teams.slice(0, currentIndex) ?? [] : []
  const add = (label: string) => <Button ref={addTrigger} type="button" size="large" onClick={() => setEditor({ mode: 'add' })}>
    <Plus size={16} aria-hidden="true" />{label}
  </Button>
  return <div className="pr-setup-page">
    <PageHead title="Judges" help={`${data.judges.length} of ${MAX_PANEL_SIZE} judges. Sign-in IDs only work for ${data.competition.name}.`}
      action={editable && !full && data.judges.length > 0 && add('Add judge')} />
    {editable && full && <p className="pr-roster-note">This event already has {MAX_PANEL_SIZE} judges.</p>}
    {data.judges.length === 0 ? <Panel className="pr-roster-empty">
      <span className="pr-roster-empty-count">0 / {MAX_PANEL_SIZE}</span>
      <h2>No judges yet</h2>
      {editable ? add('Add the first judge') : <p>This event has no assigned judges.</p>}
    </Panel> : <Panel padded={false}>
      <table role="table" aria-label="Judge panel" className="pr-data-table pr-judge-table">
        <thead role="rowgroup"><tr role="row">
          <th scope="col">Judge</th><th scope="col">Sign-in ID</th><th scope="col">Ballots</th>
          <th scope="col">Status</th>{editable && <th scope="col"><span className="sr-only">Actions</span></th>}
        </tr></thead>
        <tbody role="rowgroup">{data.judges.map(judge => {
          const received = judge.activeTeamBallots ?? judge.submittedBallots ?? 0
          const owed = pitched.filter(team => !team.ballots.some(ballot => ballot.judgeId === judge.id && ballot.status === 'SUBMITTED')).length
          const path = '/judges/' + judge.id
          const pause = judge.active ? 'Pause sign-in' : 'Resume sign-in'
          return <tr className="pr-judge-row" role="row" aria-label={judge.displayName} key={judge.id}>
            <th scope="row" role="rowheader" className="pr-judge-name">
              <span className="pr-judge-avatar" aria-hidden="true">{nameInitials(judge.displayName)}</span>
              <span><strong>{judge.displayName}</strong>
                {status === 'JUDGING' && presentation && <small>{owed ? `Owes ${owed}` : 'Up to date'}</small>}
              </span>
            </th>
            <td role="cell" className="pr-judge-credentials-cell">
              {judge.loginId ? <JudgeLoginId key={judge.loginId} loginId={judge.loginId} onCopy={() => setCopied(true)} /> : 'No sign-in ID'}
            </td>
            <td role="cell" className="pr-judge-ballots"><RosterProgress value={received} max={teamCount} label={`Ballots received from ${judge.displayName}`} /></td>
            <td role="cell" className="pr-judge-status"><Badge tone={judge.active ? 'neutral' : 'warn'}>{judge.active ? 'Active' : 'Paused'}</Badge></td>
            {editable && <td role="cell" className="pr-judge-actions"><Menu align="end"
              trigger={<Ellipsis size={18} aria-hidden="true" />}
              triggerProps={{ 'aria-label': 'Actions for ' + judge.displayName, variant: 'quiet', className: 'pr-roster-icon' }}
              items={[
                { id: 'rename', label: 'Rename', onSelect: () => setEditor({ mode: 'rename', judge }) },
                { id: 'password', label: 'Reset password', onSelect: () => setEditor({ mode: 'reset', judge }) },
                { id: 'pause', label: pause, onSelect: () => setConfirm({
                  title: `${pause} for ${judge.displayName}?`, label: pause,
                  message: judge.active ? 'The judge will be signed out. Scores are kept.' : 'The judge can sign in again with their existing credentials.',
                  run: () => update(path, 'PATCH', { active: !judge.active }),
                }) },
                { id: 'id', label: 'Regenerate sign-in ID', onSelect: () => setConfirm({
                  title: `Regenerate sign-in ID for ${judge.displayName}?`, label: 'Regenerate sign-in ID',
                  message: 'This signs the judge out and replaces their sign-in ID. Their password stays the same.',
                  run: () => update(path, 'PATCH', { regenerateLoginId: true }),
                }) },
                { id: 'remove', label: 'Remove', danger: true, separator: true,
                  disabledReason: (judge.submittedBallots ?? received) > 0 ? 'Has submitted ballots.' : undefined,
                  onSelect: () => setConfirm({
                    title: `Remove ${judge.displayName}?`, label: 'Remove', destructive: true,
                    message: 'This removes the judge from the event and frees a place on the panel.',
                    run: () => update(path, 'DELETE'),
                  }) },
              ]} /></td>}
          </tr>
        })}</tbody>
      </table>
    </Panel>}
    {editor && <JudgeEditor editor={editor} judges={data.judges} update={update} onClose={() => {
      setEditor(undefined)
      if (editor.mode === 'add') requestAnimationFrame(() => addTrigger.current?.focus())
    }} />}
    {confirm && <RosterConfirmation action={confirm} onClose={() => setConfirm(undefined)} />}
    <Toast message={copied ? 'Copied' : null} onDismiss={() => setCopied(false)} />
  </div>
}
