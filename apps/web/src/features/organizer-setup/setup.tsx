import { ArrowLeft, CircleAlert, Copy, Ellipsis, Pause, Pencil, Play, Plus, Search, Trash2, Users, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { z } from 'zod'
import { judgeChanges, judgeInput, registeredTeamInput, teamChanges } from '@pitchrank/contracts/configuration'
import type { Setup, csvPreviewSchema } from '@pitchrank/contracts/configuration'
import { businessModelFields } from '@pitchrank/contracts/registration'
import { MAX_PANEL_SIZE } from '@pitchrank/contracts/ranking'
import { ApiError } from '../../shared/http/client'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { Segmented } from '../../shared/ui/segmented'
import { eventPaths } from '../organizer-event/event-api'
import { TeamProfileSummary } from '../team-profile/team-profile'
import { TeamMembersEditor } from './team-members'
import type { MemberRow } from './team-members'
import { BusinessModelFields, fieldText, RegistrationFields, registrationFields, TeamField } from './team-registration-fields'

export type CsvReview = z.infer<typeof csvPreviewSchema>
export type Update = (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<void>
export type RosterSection = 'teams' | 'judges'

function text(data: FormData, field: string) { return String(data.get(field) ?? '') }

function EditorDialog({ label, title, icon, children, busy, variant = 'secondary', wide = false, triggerHost, triggerText }: {
  label: string
  title: string
  icon?: ReactNode
  children: ReactNode
  busy: boolean
  variant?: 'primary' | 'secondary' | 'quiet'
  wide?: boolean
  triggerHost?: HTMLElement | null
  triggerText?: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const trigger = <Button ref={opener} type="button" variant={variant} aria-label={label} title={icon && variant === 'quiet' ? label : undefined}
      className={variant === 'quiet' ? 'pr-setup-icon' : undefined} onClick={() => {
        dialog.current?.showModal()
        dialog.current?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea')?.focus({ preventScroll: true })
      }}>
    {icon}{triggerText ?? (variant !== 'quiet' && label)}
  </Button>
  return <>
    {triggerHost === undefined ? trigger : triggerHost && createPortal(trigger, triggerHost)}
    <dialog ref={dialog} className={'pr-dialog pr-setup-dialog' + (wide ? ' pr-setup-sheet' : '')} aria-labelledby={titleId}
      onClose={triggerHost === undefined ? undefined : () => opener.current?.focus()}
      onCancel={event => { if (busy) event.preventDefault() }}>
      <header className="pr-setup-dialog-heading">
        <h2 id={titleId}>{title}</h2>
        <Button variant="quiet" className="pr-setup-icon" type="button" disabled={busy} aria-label="Close dialog"
          onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></Button>
      </header>
      <div className="pr-setup-dialog-body">{children}</div>
    </dialog>
  </>
}

function ConfirmAction({ label, title, description, action, destructive = false }: {
  label: string
  title: string
  description: string
  action: () => Promise<void>
  destructive?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await action()
      dialog.current?.close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not complete this action. Try again.')
    } finally { setBusy(false) }
  }
  return <>
    <Button variant="quiet" type="button"
      onClick={() => { setError(''); dialog.current?.showModal() }}>{label}</Button>
    <dialog ref={dialog} className="pr-dialog pr-setup-confirm" aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { if (busy) event.preventDefault() }}>
      <form onSubmit={event => void confirm(event)}>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {error && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-dialog-actions">
          <Button variant="quiet" type="button" disabled={busy} autoFocus onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button variant={destructive ? 'danger' : 'primary'} type="submit" disabled={busy}>{busy ? 'Working…' : label}</Button>
        </div>
      </form>
    </dialog>
  </>
}

export function RosterImport({ preview, update }: { preview(csv: string): Promise<CsvReview>; update: Update }) {
  const previewHintId = useId()
  const [csv, setCsv] = useState('')
  const [review, setReview] = useState<{ csv: string; result: CsvReview }>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const current = review?.csv === csv ? review.result : undefined
  async function run(mode: 'preview' | 'import') {
    setBusy(true)
    setError('')
    try {
      if (mode === 'preview') setReview({ csv, result: await preview(csv) })
      else {
        await update('/csv/import', 'POST', { csv })
        setCsv('')
        setReview(undefined)
      }
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not process the CSV. Try again.') }
    finally { setBusy(false) }
  }
  return <EditorDialog label="Import CSV" title="Import team roster from CSV" busy={busy}>
    <p>Use the columns <code>name</code>, <code>project</code>, and <code>pitchOrder</code>. Optional columns are <code>description</code>, <code>teamLead</code>, <code>organization</code>, and <code>members</code>.</p>
    <p>In the members column, use a CSV-quoted JSON array with <code>name</code>, <code>sap</code>, and <code>email</code> for each person.</p>
    <label className="pr-field">Choose a CSV file<input type="file" accept=".csv,text/csv" disabled={busy} onChange={async event => {
      const file = event.target.files?.[0]
      if (!file) return
      if (file.size > 150_000) { setError('Choose a CSV file smaller than 150 KB.'); return }
      setCsv(await file.text())
      setError('')
    }} /></label>
    <label className="pr-field">CSV content<textarea value={csv} onChange={event => setCsv(event.target.value)} rows={5} maxLength={150000} disabled={busy} /></label>
    <div className="pr-csv-preview-action">
      <Button variant="secondary" disabled={!csv.trim() || busy} aria-describedby={!csv.trim() ? previewHintId : undefined}
        onClick={() => void run('preview')}>{busy ? 'Processing CSV…' : 'Preview roster'}</Button>
      {!csv.trim() && <p id={previewHintId}>Choose a CSV file or paste its contents to preview the roster.</p>}
    </div>
    {error && <p role="alert" className="pr-error">{error}</p>}
    {current && <div className="pr-csv-preview">
      {current.errors.length ? <ul className="pr-error" role="alert">{current.errors.map(({ row, message }, index) => <li key={index}>Row {row || 'check'}: {message}</li>)}</ul> : <>
        <h3>{current.rows.length} valid teams. Importing replaces the current setup roster.</h3>
        <ul>{current.rows.map(team => <li key={team.pitchOrder}>{team.pitchOrder}. {team.name} · {team.project}</li>)}</ul>
        <Button disabled={busy} onClick={() => void run('import')}>Replace roster</Button>
      </>}
    </div>}
  </EditorDialog>
}

function needsMemberReview(team: Setup['teams'][number]) {
  const notes = team.legacyMemberNotes?.trim()
  if (!notes) return false
  const size = team.registration?.teamSize
  return team.members.some(member => !member.sap || !member.email)
    || (size !== undefined && team.members.length + 1 !== size)
    || (size === 1 && !/^(?:n\/?a|none|no(?: additional (?:team )?members?)?|nil|not applicable|[-–—.]+)[.!]?$/i.test(notes))
}

function TeamEditor({ team, update, nextPitch, compact = false, triggerHost }: {
  team?: Setup['teams'][number]
  update: Update
  nextPitch?: number
  compact?: boolean
  triggerHost?: HTMLElement | null
}) {
  const [members, setMembers] = useState<MemberRow[]>(() => team?.members.map((member, id) => ({
    id, name: member.name, sap: member.sap ?? '', email: member.email ?? '',
  })) ?? [])
  const [membersEdited, setMembersEdited] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const feedback = useRef<HTMLDivElement>(null)
  const feedbackTitle = useId()

  function reportError(message: string, fields: Record<string, string> = {}) {
    setError(message)
    setFieldErrors(fields)
    requestAnimationFrame(() => feedback.current?.focus())
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const input = new FormData(form)
    const project = fieldText(input, 'project')
    const entryId = fieldText(input, 'registrationEntryId')
    const pitchOrder = Number(input.get('pitchOrder'))
    const active = input.has('active')
    const registration = Object.fromEntries(registrationFields.map(({ key }) => [key,
      key === 'teamSize' ? Number(fieldText(input, 'registration.' + key)) : fieldText(input, 'registration.' + key),
    ]))
    const teamSizeChanged = registration.teamSize !== (team?.registration?.teamSize ?? 0)
    const registrationChanged = registrationFields.some(({ key }) =>
      registration[key] !== (team?.registration?.[key] ?? (key === 'teamSize' ? 0 : '')))
    const businessModel = Object.fromEntries(businessModelFields.map(([key]) => [key, fieldText(input, 'businessModel.' + key)]))
    const businessModelChanged = businessModelFields.some(([key]) => businessModel[key] !== (team?.businessModel?.[key] ?? ''))
    const parsed = (team ? teamChanges : registeredTeamInput).safeParse({
      name: fieldText(input, 'name') || project.slice(0, 100), project,
      description: fieldText(input, 'description'), teamLead: fieldText(input, 'teamLead'), organization: fieldText(input, 'organization'),
      ...(!team || entryId !== (team.registrationEntryId ?? '') ? { registrationEntryId: entryId } : {}),
      ...(!team || registrationChanged ? { registration } : {}),
      ...(!team || businessModelChanged ? { businessModel } : {}),
      ...(!team || membersEdited ? { members: members.map(({ name, sap, email }) => ({ name, sap, email })) } : {}),
      ...(!team || pitchOrder !== team.pitchOrder ? { pitchOrder } : {}),
      ...(!team || active !== team.active ? { active } : {}),
    })
    setStatus('')
    if (!parsed.success) {
      const fields: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'name' && !fieldText(input, 'name')) continue
        const key = issue.code === 'custom' && issue.path.length === 1 && issue.path[0] === 'members'
          ? 'registration.teamSize' : issue.path.join('.')
        const control = form.elements.namedItem(key)
        if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) continue
        fields[key] = issue.code === 'custom' ? issue.message
          : control.type === 'email' && control.value.trim() ? 'Enter a valid email address.'
            : control instanceof HTMLInputElement && control.type === 'number' ? 'Enter a whole number from ' + control.min + ' to ' + control.max + '.'
              : control.value.trim() ? 'Check the value and length.' : 'Complete this field.'
      }
      reportError('Review the highlighted fields.', fields)
      return
    }
    if ((membersEdited || teamSizeChanged) && team && (team.registration || registrationChanged) && members.length + 1 !== registration.teamSize) {
      reportError('Review the team size.', { 'registration.teamSize': 'The team size must match the lead and the members listed below.' })
      return
    }
    setError('')
    setFieldErrors({})
    setBusy(true)
    try {
      await update(team ? '/teams/' + team.id : '/teams', team ? 'PATCH' : 'POST', parsed.data)
      if (!team) {
        form.reset()
        setMembers([])
      }
      setMembersEdited(false)
      setStatus(team ? 'Team details saved.' : 'Team added.')
    } catch (failure) { reportError(failure instanceof Error ? failure.message : 'Could not save the team.') }
    finally { setBusy(false) }
  }
  const firstError = Object.keys(fieldErrors)[0]
  return <EditorDialog label={team ? compact ? 'Edit ' + team.name : 'Edit team details' : 'Add team'} title={team ? 'Edit ' + team.name : 'Add team'}
    variant={compact ? 'quiet' : team ? 'secondary' : 'primary'} busy={busy} wide triggerHost={triggerHost}
    triggerText={compact ? 'Edit' : undefined} icon={compact ? <Pencil size={16} aria-hidden="true" /> : !team ? <Plus size={16} aria-hidden="true" /> : undefined}>
    <form aria-label={team ? 'Edit ' + team.name : 'New team'} className="pr-setup-form" noValidate
      onSubmit={event => void submit(event)} onChange={event => {
        const control = event.target
        if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) || !fieldErrors[control.name]) return
        const remaining = Object.fromEntries(Object.entries(fieldErrors).filter(([key]) => key !== control.name))
        setFieldErrors(remaining)
        if (!Object.keys(remaining).length) setError('')
      }}>
      {!team && <p className="pr-setup-wide pr-team-form-intro">Complete the registration and business model. For a solo entry, enter a team size of one.</p>}
      {error && <div ref={feedback} tabIndex={-1} role="alert" aria-labelledby={feedbackTitle} className="pr-setup-wide pr-team-form-error">
        <p id={feedbackTitle} className="pr-error"><CircleAlert size={16} aria-hidden="true" />{error}</p>
        {firstError && <button className="pr-text-link" type="button" onClick={event => {
          const control = event.currentTarget.form?.elements.namedItem(firstError)
          if (!(control instanceof HTMLElement)) return
          const section = control.closest('details')
          if (section) section.open = true
          control.focus()
        }}>Go to first field</button>}
      </div>}
      <RegistrationFields team={team} nextPitch={nextPitch} activeSetup errors={fieldErrors} disabled={busy} />
      <TeamMembersEditor rows={members} onChange={rows => { setMembers(rows); setMembersEdited(true) }}
        required={!team || membersEdited} disabled={busy} errors={fieldErrors} legacyNotes={team?.legacyMemberNotes}
        reviewNeeded={Boolean(team && needsMemberReview(team))} />
      <BusinessModelFields team={team} errors={fieldErrors} disabled={busy} />
      <details className="pr-project-fields pr-setup-wide">
        <summary>Project details <small>Optional</small></summary>
        <div className="pr-setup-form">
          <TeamField name="name" label="Team name" value={team?.name === team?.project ? undefined : team?.name}
            hint="Defaults to the project title." limit={100} error={fieldErrors.name} disabled={busy} />
          <TeamField name="organization" label="Organization" value={team?.organization} limit={2000}
            error={fieldErrors.organization} disabled={busy} />
          <TeamField name="description" label="Project description" value={team?.description} limit={2000}
            error={fieldErrors.description} disabled={busy} multiline wide />
        </div>
      </details>
      {team && <label className="pr-setup-check"><input name="active" type="checkbox" defaultChecked={team.active}
        disabled={busy} /> Active on the roster</label>}
      {!team && <input name="active" type="hidden" value="true" />}
      <div className="pr-setup-actions pr-setup-wide">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : team ? 'Save team details' : 'Add team'}</Button>
        {status && <p role="status">{status}</p>}
      </div>
    </form>
  </EditorDialog>
}

function TeamDeleteAction({ team, eventName, update, disabled }: {
  team: Setup['teams'][number]
  eventName: string
  update: Update
  disabled: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [conflict, setConflict] = useState(false)
  const submitted = team.submittedBallots ?? 0
  const blocked = conflict || submitted > 0
  const path = '/teams/' + team.id
  const label = 'Delete ' + team.name

  useEffect(() => {
    if (blocked && !busy && dialog.current?.open) cancel.current?.focus()
  }, [blocked, busy])

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      if (blocked) await update(path, 'PATCH', { active: false })
      else await update(path, 'DELETE')
      dialog.current?.close()
    } catch (failure) {
      if (!blocked && failure instanceof ApiError && failure.status === 409 && failure.code === 'TEAM_HAS_SCORES') {
        setConflict(true)
      } else {
        setError(failure instanceof Error ? failure.message : 'Could not complete this action. Try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  return <>
    <Button variant="quiet" type="button" aria-label={label} disabled={disabled}
      onClick={() => { setError(''); dialog.current?.showModal() }}>
      <Trash2 size={16} aria-hidden="true" /> Delete
    </Button>
    <dialog ref={dialog} className="pr-dialog pr-setup-confirm pr-team-delete-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { if (busy) event.preventDefault() }}>
      <form onSubmit={event => void confirm(event)}>
        <h2 id={titleId}>{blocked ? team.name + " can't be deleted" : label + '?'}</h2>
        <div id={descriptionId}>
          {blocked ? <>
            <p>{submitted === 1 ? 'One judge has' : submitted === 2 ? 'Two judges have' : submitted === 3 ? 'Three judges have' : 'Judges have'}
              {' already submitted scores for ' + team.name + '. Deleting would erase their work.'}</p>
            <p>{team.active
              ? 'Deactivate it instead. It leaves the judges’ lists, the standings and the ballot count, and its scores are kept. You can activate it again before judging closes.'
              : 'This team is already inactive and its submitted scores are kept.'}</p>
          </> : <>
            <p>No judge has submitted scores for {team.name}. Deleting removes the team and its registration details from {eventName}.</p>
            <p>This can’t be undone.{team.active && ' To hide it for now, deactivate it instead.'}</p>
          </>}
        </div>
        {error && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-dialog-actions">
          <Button ref={cancel} variant="secondary" type="button" disabled={busy} autoFocus onClick={() => dialog.current?.close()}>Cancel</Button>
          {(!blocked || team.active) && <Button variant={blocked ? 'primary' : 'danger'} type="submit" disabled={busy}>
            {blocked ? <Pause size={14} aria-hidden="true" /> : <Trash2 size={14} aria-hidden="true" />}
            {busy ? 'Working…' : blocked ? 'Deactivate ' + team.name : 'Delete team'}
          </Button>}
        </div>
      </form>
    </dialog>
  </>
}

function RowActions({ name, children }: { name: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  return <div className="pr-row-action-menu"
    onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}
    onKeyDown={event => {
      if (event.key !== 'Escape' || !open || (event.target instanceof Element && event.target.closest('dialog[open]'))) return
      setOpen(false)
      trigger.current?.focus()
    }}>
    <Button variant="quiet" type="button" className="pr-setup-icon" ref={trigger}
      aria-label={'Actions for ' + name} aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
      <Ellipsis size={18} aria-hidden="true" />
    </Button>
    <div className="pr-row-action-popover" id={id} hidden={!open}>{open && children}</div>
  </div>
}

function TeamEntry({ team, eventName, teamRosterPath, editable, update, hidden, panelSize }: {
  team: Setup['teams'][number]
  eventName: string
  teamRosterPath: string
  editable: boolean
  update: Update
  hidden: boolean
  panelSize: number
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const profilePath = teamRosterPath + '?team=' + encodeURIComponent(team.id)
  const activationLabel = team.active ? 'Deactivate' : 'Activate'
  const needsReview = needsMemberReview(team)

  async function toggleActive() {
    setError('')
    setBusy(true)
    try {
      await update('/teams/' + team.id, 'PATCH', { active: !team.active })
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not update this team. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return <tr role="row" className="pr-team-roster-row" aria-label={team.name} hidden={hidden} data-inactive={!team.active || undefined}>
    <td role="cell" className="pr-roster-order"><span className="pr-roster-pitch">{String(team.pitchOrder).padStart(2, '0')}</span></td>
    <th role="rowheader" scope="row" className="pr-roster-team">
      <Link to={profilePath} aria-label={team.name}>
        <span>{team.name}</span>
        {(team.registrationEntryId || team.project !== team.name) && <small>
          {team.registrationEntryId}{team.registrationEntryId && team.project !== team.name && ' · '}
          {team.project !== team.name && team.project}
        </small>}
      </Link>
      {needsReview && <div className="pr-roster-badges"><Badge tone="warn">Member details need review</Badge></div>}
    </th>
    <td role="cell" className="pr-roster-status">
      <div>
        {!team.active && <Badge>Inactive</Badge>}
        <span className="pr-roster-ballots" title="Submitted ballots">{team.submittedBallots ?? 0}/{panelSize} <span className="sr-only">ballots submitted</span>
          <span className="pr-roster-ballot-label" aria-hidden="true">ballots</span>
        </span>
      </div>
    </td>
    {editable && <td role="cell" className="pr-roster-action-cell">
      <div className="pr-roster-actions">
        <TeamEditor team={team} update={update} compact />
        <RowActions name={team.name}>
          <Button variant="quiet" type="button" aria-label={activationLabel + ' ' + team.name}
            disabled={busy} onClick={() => void toggleActive()}>
            {team.active ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}{busy ? 'Updating…' : activationLabel}
          </Button>
          <TeamDeleteAction team={team} eventName={eventName} update={update} disabled={busy} />
        </RowActions>
      </div>
      {error && <p className="pr-error pr-roster-action-error" role="alert">{error}</p>}
    </td>}
  </tr>
}

function JudgeEditor({ judge, update, resetPassword = false, triggerHost }: {
  judge?: Setup['judges'][number]; update: Update; resetPassword?: boolean; triggerHost?: HTMLElement | null
}) {
  const [error, setError] = useState('')
  const [field, setField] = useState<'displayName' | 'password'>()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const input = new FormData(form)
    const displayName = text(input, 'displayName').trim()
    const password = text(input, 'password')
    const parsed = judge ? judgeChanges.safeParse(resetPassword ? { password } : { displayName })
      : judgeInput.safeParse({ displayName, password })
    setStatus('')
    if (!parsed.success) {
      const invalid = parsed.error.issues[0]?.path[0] === 'password' ? 'password' : 'displayName'
      setField(invalid)
      setError(invalid === 'password'
        ? 'Use a password of at least 12 characters and at most 72 bytes.'
        : 'Enter the judge’s name.')
      const control = form.elements.namedItem(invalid)
      if (control instanceof HTMLInputElement) control.focus()
      return
    }
    setError('')
    setField(undefined)
    setBusy(true)
    try {
      await update(judge ? '/judges/' + judge.id : '/judges', judge ? 'PATCH' : 'POST', parsed.data)
      const passwordField = form.elements.namedItem('password')
      if (passwordField instanceof HTMLInputElement) passwordField.value = ''
      if (!judge) form.reset()
      setStatus(resetPassword ? 'Password reset.' : judge ? 'Judge details saved.' : 'Judge added.')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not save the judge.') }
    finally { setBusy(false) }
  }
  const label = resetPassword ? 'Reset password' : judge ? 'Edit judge details' : 'Add judge'
  return <EditorDialog label={label} title={judge ? label + ' for ' + judge.displayName : label}
    icon={resetPassword ? undefined : judge ? <Pencil size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
    variant={judge ? 'quiet' : 'primary'} triggerText={judge ? (resetPassword ? label : 'Rename') : undefined}
    busy={busy} triggerHost={triggerHost}>
    <form aria-label={resetPassword ? 'Reset password' : judge ? 'Edit ' + judge.displayName : 'New judge'} className="pr-judge-form" noValidate
      onChange={event => {
        if (event.target instanceof HTMLInputElement && event.target.name === field) {
          setField(undefined)
          setError('')
        }
      }} onSubmit={event => void submit(event)}>
      {resetPassword && <p>Changing this judge’s password will sign them out.</p>}
      {!resetPassword && <TeamField label="Judge name" name="displayName" value={judge?.displayName} required limit={100}
        error={field === 'displayName' ? error : undefined} disabled={busy} />}
      {(!judge || resetPassword) && <TeamField label={resetPassword ? 'New password' : 'Password'} name="password"
        type="password" autoComplete="new-password" hint="Use at least 12 characters." required limit={72}
        error={field === 'password' ? error : undefined} disabled={busy} />}
      {error && !field && <p role="alert" className="pr-error">{error}</p>}
      <div className="pr-setup-actions pr-setup-wide">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : resetPassword ? label : judge ? 'Save judge details' : label}</Button>
        {status && <p role="status">{status}</p>}
      </div>
    </form>
  </EditorDialog>
}

function JudgeLoginId({ loginId, editable }: { loginId: string; editable: boolean }) {
  const [message, setMessage] = useState('')
  const [showId, setShowId] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(loginId)
      setShowId(false)
      setMessage('Judge ID copied.')
    } catch {
      setShowId(true)
      setMessage('Select the ID to copy it.')
    }
  }
  return <div className="pr-judge-login-id">
    <p><span>Judge ID</span> <strong>{showId ? loginId : 'PR-••••••••' + loginId.slice(-4)}</strong></p>
    {editable && <Button variant="quiet" type="button" aria-label="Copy judge ID" className="pr-copy-id" onClick={() => void copy()}>
      <Copy size={16} aria-hidden="true" />
    </Button>}
    {message && <small role="status">{message}</small>}
  </div>
}

function JudgeEntry({ judge, teamCount, update, editable }: {
  judge: Setup['judges'][number]; teamCount: number; update: Update; editable: boolean
}) {
  const accountAction = judge.active ? 'Pause access' : 'Resume access'
  const path = '/judges/' + judge.id
  const ballotsReceived = judge.activeTeamBallots ?? judge.submittedBallots ?? 0
  const hasSubmitted = (judge.submittedBallots ?? ballotsReceived) > 0
  return <tr role="row" className="pr-judge-row" aria-label={judge.displayName}>
    <th role="rowheader" scope="row" className="pr-judge-name">
      <strong>{judge.displayName}</strong>
      <Badge tone={judge.active ? 'ok' : 'neutral'}>{judge.active ? 'Sign-in enabled' : 'Sign-in paused'}</Badge>
    </th>
    <td role="cell" className="pr-judge-credentials">
      {judge.loginId ? <JudgeLoginId key={judge.loginId} loginId={judge.loginId} editable={editable} /> : 'No judge ID'}
    </td>
    <td role="cell" className="pr-judge-ballots">
      <span>{ballotsReceived}/{teamCount}<span className="pr-judge-ballot-label"> ballots received</span></span>
      <progress aria-label={`Ballots received from ${judge.displayName}`} aria-valuetext={`${ballotsReceived} of ${teamCount}`}
        max={teamCount || 1} value={ballotsReceived} />
    </td>
    {editable && <td role="cell" className="pr-judge-actions">
      <RowActions name={judge.displayName}>
        <JudgeEditor judge={judge} update={update} />
        <JudgeEditor judge={judge} update={update} resetPassword />
        <ConfirmAction label="Regenerate login ID" title={'Regenerate login ID for ' + judge.displayName + '?'}
          description="This signs the judge out and replaces their sign-in ID. Their password stays the same."
          action={() => update(path, 'PATCH', { regenerateLoginId: true })} />
        <ConfirmAction label={accountAction} title={accountAction + ' for ' + judge.displayName + '?'}
          description={judge.active ? 'The judge will be signed out and their submitted evaluations will still count.' : 'The judge can sign in again with their existing credentials.'}
          action={() => update(path, 'PATCH', { active: !judge.active })} destructive={judge.active} />
        {!hasSubmitted && <ConfirmAction label="Remove judge" title={'Remove ' + judge.displayName + '?'}
          description="This removes the judge from the competition and frees a place on the panel."
          action={() => update(path, 'DELETE')} destructive />}
      </RowActions>
      {hasSubmitted && <p className="pr-judge-remove-reason">Submitted ballots prevent removal.</p>}
    </td>}
  </tr>
}

function RosterEmpty({ title, detail, action }: { title: string; detail: string; action?: ReactNode }) {
  return <Panel className="pr-roster-empty">
    <span className="pr-roster-empty-icon"><Users size={22} aria-hidden="true" /></span>
    <h2>{title}</h2>
    <p>{detail}</p>
    {action}
  </Panel>
}

export function OrganizerRosterPage({ data, section, teamId, update, preview }: {
  data: Setup; section: RosterSection; teamId?: string; update: Update; preview(csv: string): Promise<CsvReview>
}) {
  const [teamSearch, setTeamSearch] = useState('')
  const [activity, setActivity] = useState<'all' | 'active' | 'inactive'>('all')
  const [reviewOnly, setReviewOnly] = useState(false)
  const [addTriggerHost, setAddTriggerHost] = useState<HTMLSpanElement | null>(null)
  const teamSearchInput = useRef<HTMLInputElement>(null)
  const activeSetup = data.competition.status === 'SETUP'
  const judging = data.competition.status === 'JUDGING'
  const editable = activeSetup || judging
  const teamRosterPath = eventPaths(data.competition.id).teams
  const noTeams = data.teams.length === 0
  const noJudges = data.judges.length === 0
  const fullPanel = data.judges.length >= MAX_PANEL_SIZE
  const canAddJudges = editable && !fullPanel
  if (section === 'teams' && teamId) {
    const team = data.teams.find(item => item.id === teamId)
    return <>
      <Link className="pr-text-link pr-setup-back" to={teamRosterPath}><ArrowLeft size={16} aria-hidden="true" />Back to team roster</Link>
      {team ? <TeamProfileSummary team={team} showMemberContacts action={editable &&
        <TeamEditor key={team.id} team={team} update={update} />
      } /> : <Panel className="pr-state-note">
        <h1>Team unavailable</h1><p>Check the team roster for the current entries.</p>
      </Panel>}
    </>
  }

  const usedPitches = new Set(data.teams.map(team => team.pitchOrder))
  let nextPitch = 1
  while (usedPitches.has(nextPitch) && nextPitch <= 500) nextPitch++
  const searchTerms = teamSearch.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const activeCount = data.teams.filter(team => team.active).length
  const reviewCount = data.teams.filter(needsMemberReview).length
  const canFilterReview = reviewCount > 0 && reviewCount < data.teams.length
  const visibleTeamIds = new Set(data.teams.filter(team => {
    if (activity !== 'all' && team.active !== (activity === 'active')) return false
    if (reviewOnly && canFilterReview && !needsMemberReview(team)) return false
    const searchable = [team.name, team.project, 'Entry ' + (team.registrationEntryId ?? ''), team.registration?.track].join(' ').toLowerCase()
    return searchTerms.every(term => searchable.includes(term))
  }).map(team => team.id))
  const visibleCount = visibleTeamIds.size
  // The dialog stays mounted when its trigger moves from the empty state to the page heading.
  const addTrigger = <span className="pr-setup-action-slot" ref={setAddTriggerHost} />
  return <div className="pr-setup-page">
    {section === 'teams'
      ? <PageHead title="Teams" help={judging
        ? 'Roster changes reach judges within a few seconds.'
        : activeSetup ? 'Manage teams and their pitch order.' : 'Team roster for the completed event.'}
        action={editable && (activeSetup || !noTeams) && <div className="pr-setup-head-actions">
          {activeSetup && <RosterImport preview={preview} update={update} />}
          {!noTeams && addTrigger}
        </div>} />
      : <PageHead title={'Judges for ' + data.competition.name}
        help="Each event has its own judges. Judge IDs from other events don't work here."
        action={canAddJudges && !noJudges && addTrigger} />}
    {section === 'teams' && (noTeams ? <RosterEmpty title="No teams yet"
      detail={editable ? 'Add a team to start the pitch order.' : 'This event has no team records.'}
      action={editable && addTrigger} /> : <>
      <div className="pr-team-roster-toolbar">
        <div className="pr-team-roster-filters">
          <Segmented label="Team status" value={activity} onChange={setActivity} options={[
            { value: 'all', label: 'All ' + data.teams.length },
            { value: 'active', label: 'Active ' + activeCount },
            { value: 'inactive', label: 'Inactive ' + (data.teams.length - activeCount) },
          ]} />
          {canFilterReview && <Button type="button" variant="secondary" className="pr-roster-filter" aria-pressed={reviewOnly}
            onClick={() => setReviewOnly(value => !value)}>Needs review <span>{reviewCount}</span></Button>}
        </div>
        <label className="pr-field pr-team-search">
          <Search size={16} aria-hidden="true" />
          <input ref={teamSearchInput} type="search" aria-label="Search teams" value={teamSearch}
            onChange={event => setTeamSearch(event.target.value)} placeholder="Search name, entry ID or track" />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{visibleCount === data.teams.length
        ? `${data.teams.length} ${data.teams.length === 1 ? 'team' : 'teams'}`
        : `Showing ${visibleCount} of ${data.teams.length} teams`}</p>
      <Panel padded={false} className="pr-team-roster-list">
        <table role="table" aria-label="Registered teams" className="pr-team-roster-table" hidden={!visibleCount}>
          <thead role="rowgroup" className="sr-only"><tr role="row">
            <th role="columnheader" scope="col">Pitch</th>
            <th role="columnheader" scope="col">Team and project</th>
            <th role="columnheader" scope="col">Status and ballots</th>
            {editable && <th role="columnheader" scope="col">Actions</th>}
          </tr></thead>
          <tbody role="rowgroup">{data.teams.map(team => <TeamEntry key={team.id} team={team} eventName={data.competition.name}
            teamRosterPath={teamRosterPath} panelSize={data.judges.length} editable={editable} update={update} hidden={!visibleTeamIds.has(team.id)} />)}</tbody>
        </table>
        {!visibleCount && <div className="pr-team-roster-empty">
          <h2>No matching teams</h2>
          <p>Try a different filter or search.</p>
          <Button type="button" variant="quiet" onClick={() => {
            setActivity('all')
            setTeamSearch('')
            setReviewOnly(false)
            teamSearchInput.current?.focus()
          }}>Clear filters</Button>
        </div>}
      </Panel>
    </>)}
    {section === 'judges' && <>
      <div className="pr-judge-capacity">
        <strong>{data.judges.length} of {MAX_PANEL_SIZE} judges</strong>
        {editable && fullPanel && <p>This event already has {MAX_PANEL_SIZE} judges.</p>}
      </div>
      {noJudges ? <RosterEmpty title="No judges yet"
        detail={editable ? 'Add a judge to start the panel.' : 'This event has no assigned judges.'}
        action={canAddJudges && addTrigger} />
        : <Panel padded={false}>
          <table role="table" aria-label="Judge panel" className="pr-judge-table">
            <thead role="rowgroup"><tr role="row">
              <th role="columnheader" scope="col">Judge</th>
              <th role="columnheader" scope="col">Login ID</th>
              <th role="columnheader" scope="col">Ballots received</th>
              {editable && <th role="columnheader" scope="col">Actions</th>}
            </tr></thead>
            <tbody role="rowgroup">{data.judges.map(judge =>
              <JudgeEntry key={judge.id} judge={judge} teamCount={activeCount} editable={editable} update={update} />)}</tbody>
          </table>
        </Panel>}
    </>}
    {section === 'teams' && editable && <TeamEditor update={update} triggerHost={addTriggerHost}
      nextPitch={nextPitch <= 500 ? nextPitch : undefined} />}
    {section === 'judges' && canAddJudges && <JudgeEditor update={update} triggerHost={addTriggerHost} />}
  </div>
}
