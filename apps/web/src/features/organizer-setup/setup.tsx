import { ArrowLeft, CircleAlert, Copy, FileUp, LockKeyhole, Pencil, Plus, Search, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { z } from 'zod'
import { judgeChanges, judgeInput, registeredTeamInput, teamChanges } from '@pitchrank/contracts/configuration'
import type { Setup, csvPreviewSchema } from '@pitchrank/contracts/configuration'
import { businessModelFields } from '@pitchrank/contracts/registration'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { TeamProfileSummary } from '../team-profile/team-profile'
import { TeamMembersEditor } from './team-members'
import type { MemberRow } from './team-members'
import { BusinessModelFields, fieldText, RegistrationFields, registrationFields, TeamField } from './team-registration-fields'

export type CsvReview = z.infer<typeof csvPreviewSchema>
export type Update = (path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: unknown) => Promise<void>
export type RosterSection = 'teams' | 'judges'

const teamRosterPath = '/organizer/teams'

function text(data: FormData, field: string) { return String(data.get(field) ?? '') }

function EditorDialog({ label, title, icon, children, busy, variant = 'secondary', wide = false }: {
  label: string
  title: string
  icon?: ReactNode
  children: ReactNode
  busy: boolean
  variant?: 'primary' | 'secondary' | 'quiet'
  wide?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  return <>
    <Button type="button" variant={variant} aria-label={label} title={icon && variant === 'quiet' ? label : undefined}
      className={variant === 'quiet' ? 'pr-setup-icon' : undefined} onClick={() => dialog.current?.showModal()}>
      {icon}{variant !== 'quiet' && label}
    </Button>
    <dialog ref={dialog} className={'pr-dialog pr-setup-dialog' + (wide ? ' pr-setup-sheet' : '')} aria-labelledby={titleId}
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

function ConfirmAction({ label, title, description, action, disabled, reasonId, destructive = false }: {
  label: string
  title: string
  description: string
  action: () => Promise<void>
  disabled?: boolean
  reasonId?: string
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
    <Button variant="secondary" type="button" disabled={disabled} aria-describedby={reasonId} className={destructive ? 'pr-setup-danger' : undefined}
      onClick={() => { setError(''); dialog.current?.showModal() }}>{label}</Button>
    <dialog ref={dialog} className="pr-dialog pr-setup-confirm" aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { if (busy) event.preventDefault() }}>
      <form onSubmit={event => void confirm(event)}>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {error && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-dialog-actions">
          <Button variant="quiet" type="button" disabled={busy} autoFocus onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Working…' : label}</Button>
        </div>
      </form>
    </dialog>
  </>
}

export function RosterImport({ preview, update }: { preview(csv: string): Promise<CsvReview>; update: Update }) {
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
  return <EditorDialog label="Import" title="Import team roster from CSV" icon={<FileUp size={16} aria-hidden="true" />} busy={busy}>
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
    <Button variant="secondary" disabled={!csv.trim() || busy} onClick={() => void run('preview')}>Preview roster</Button>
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

function TeamEditor({ activeSetup, team, update, nextPitch, lockReason, compact = false }: {
  activeSetup: boolean
  team?: Setup['teams'][number]
  update: Update
  nextPitch?: number
  lockReason?: string
  compact?: boolean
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
  const lockId = useId()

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
      ...(activeSetup && (!team || entryId !== (team.registrationEntryId ?? '')) ? { registrationEntryId: entryId } : {}),
      ...(!team || registrationChanged ? { registration } : {}),
      ...(!team || businessModelChanged ? { businessModel } : {}),
      ...(!team || membersEdited ? { members: members.map(({ name, sap, email }) => ({ name, sap, email })) } : {}),
      ...(activeSetup ? { pitchOrder: Number(input.get('pitchOrder')), active: input.has('active') } : {}),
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
  return <EditorDialog label={team ? 'Edit team details' : 'Add team'} title={team ? 'Edit ' + team.name : 'Add team'}
    variant={compact ? 'quiet' : team ? 'secondary' : 'primary'} busy={busy} wide
    icon={compact ? <Pencil size={16} aria-hidden="true" /> : !team ? <Plus size={16} aria-hidden="true" /> : undefined}>
    <form aria-label={team ? 'Edit ' + team.name : 'New team'} className="pr-setup-form" noValidate
      onSubmit={event => void submit(event)} onChange={event => {
        const control = event.target
        if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement) || !fieldErrors[control.name]) return
        const remaining = Object.fromEntries(Object.entries(fieldErrors).filter(([key]) => key !== control.name))
        setFieldErrors(remaining)
        if (!Object.keys(remaining).length) setError('')
      }}>
      {!team && <p className="pr-setup-wide pr-team-form-intro">Complete the registration and business model. For a solo entry, enter a team size of one.</p>}
      {lockReason && <p id={lockId} className="pr-setup-wide pr-setup-lock"><LockKeyhole size={14} aria-hidden="true" />{lockReason}</p>}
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
      <RegistrationFields team={team} nextPitch={nextPitch} activeSetup={activeSetup} errors={fieldErrors} disabled={busy}
        lockId={lockReason ? lockId : undefined} />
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
        disabled={busy || !activeSetup} aria-describedby={lockReason ? lockId : undefined} /> Active on the roster</label>}
      {!team && <input name="active" type="hidden" value="true" />}
      <div className="pr-setup-actions pr-setup-wide">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : team ? 'Save team details' : 'Add team'}</Button>
        {status && <p role="status">{status}</p>}
      </div>
    </form>
    {team && <div className="pr-setup-account-actions">
      <ConfirmAction label="Remove team" title={'Remove ' + team.name + '?'}
        description="This team will be removed from the roster."
        action={() => update('/teams/' + team.id, 'DELETE')} disabled={busy || !activeSetup} reasonId={lockReason ? lockId : undefined} destructive />
    </div>}
  </EditorDialog>
}

function TeamEntry({ team, activeSetup, update, lockReason, hidden }: {
  team: Setup['teams'][number]
  activeSetup: boolean
  update: Update
  lockReason?: string
  hidden: boolean
}) {
  const profilePath = teamRosterPath + '?team=' + encodeURIComponent(team.id)
  return <tr role="row" className="pr-team-roster-row" aria-label={team.name} hidden={hidden}>
    <td role="cell" className="pr-roster-order"><span className="pr-roster-pitch">{String(team.pitchOrder).padStart(2, '0')}</span></td>
    <th role="rowheader" scope="row" className="pr-roster-team">
      <Link to={profilePath}>{team.name}</Link>
      {(team.registrationEntryId || team.project !== team.name) && <small>
        {team.registrationEntryId && <span className="pr-roster-mobile-entry">{team.registrationEntryId}{team.project !== team.name && ' · '}</span>}
        {team.project !== team.name && team.project}
      </small>}
      {(!team.active || needsMemberReview(team)) && <div className="pr-roster-badges">
        {!team.active && <Badge>Inactive</Badge>}
        {needsMemberReview(team) && <Badge tone="warn">Member details need review</Badge>}
      </div>}
    </th>
    <td role="cell" className="pr-roster-lead"><span className="pr-roster-mobile-label" aria-hidden="true">Lead </span>{team.teamLead || '—'}</td>
    <td role="cell" className="pr-roster-members"><span className="pr-roster-mobile-label" aria-hidden="true">Members </span>
      {team.registration?.teamSize ?? (team.members.length + Number(Boolean(team.teamLead)))}
    </td>
    <td role="cell" className="pr-roster-entry-id">{team.registrationEntryId || '—'}</td>
    <td role="cell" className="pr-roster-action-cell">
      <div className="pr-roster-actions">
        <Button asChild variant="secondary"><Link to={profilePath} aria-label={'View profile for ' + team.name}>Open</Link></Button>
        <TeamEditor team={team} activeSetup={activeSetup} update={update} lockReason={lockReason} compact />
      </div>
    </td>
  </tr>
}

function JudgeEditor({ judge, update, resetPassword = false, lockReason }: {
  judge?: Setup['judges'][number]; update: Update; resetPassword?: boolean; lockReason?: string
}) {
  const [error, setError] = useState('')
  const [field, setField] = useState<'displayName' | 'password'>()
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const lockId = useId()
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
    variant={resetPassword ? 'secondary' : judge ? 'quiet' : 'primary'} busy={busy}>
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
    {judge && !resetPassword && <div className="pr-setup-account-actions">
      {lockReason && <p id={lockId} className="pr-setup-lock"><LockKeyhole size={14} aria-hidden="true" />{lockReason}</p>}
      <ConfirmAction label="Remove judge" title={'Remove ' + judge.displayName + '?'}
        description="This removes the judge from the competition and frees a place on the panel."
        action={() => update('/judges/' + judge.id, 'DELETE')} disabled={busy || Boolean(lockReason)} reasonId={lockReason ? lockId : undefined} destructive />
    </div>}
  </EditorDialog>
}

function JudgeLoginId({ loginId }: { loginId: string }) {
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
    <Button variant="quiet" type="button" aria-label="Copy judge ID" className="pr-copy-id" onClick={() => void copy()}>
      <Copy size={16} aria-hidden="true" />
    </Button>
    {message && <small role="status">{message}</small>}
  </div>
}

function JudgeEntry({ judge, seat, update, lockReason }: {
  judge?: Setup['judges'][number]; seat: number; update: Update; lockReason?: string
}) {
  const accountAction = judge?.active ? 'Pause access' : 'Resume access'
  return <article className="pr-panel pr-judge-seat" aria-label={judge?.displayName ?? 'Seat ' + seat}>
    <p className="pr-seat-number">Seat {seat}</p>
    {judge ? <>
      <header className="pr-judge-seat-heading">
        <h2>{judge.displayName}</h2>
        <JudgeEditor judge={judge} update={update} lockReason={lockReason} />
      </header>
      {judge.loginId && <JudgeLoginId key={judge.loginId} loginId={judge.loginId} />}
      <p><Badge tone={judge.active ? 'ok' : 'neutral'}>{judge.active ? 'Sign-in enabled' : 'Sign-in paused'}</Badge></p>
      <div className="pr-judge-seat-actions">
        <JudgeEditor judge={judge} update={update} resetPassword />
        <ConfirmAction label={accountAction} title={accountAction + ' for ' + judge.displayName + '?'}
          description={judge.active ? 'The judge will be signed out and their submitted evaluations will still count.' : 'The judge can sign in again with their existing credentials.'}
          action={() => update('/judges/' + judge.id, 'PATCH', { active: !judge.active })} destructive={judge.active} />
      </div>
    </> : <h2>Unassigned</h2>}
  </article>
}

export function OrganizerRosterPage({ data, section, teamId, update, preview }: {
  data: Setup; section: RosterSection; teamId?: string; update: Update; preview(csv: string): Promise<CsvReview>
}) {
  const [teamSearch, setTeamSearch] = useState('')
  const [reviewOnly, setReviewOnly] = useState(false)
  const teamSearchInput = useRef<HTMLInputElement>(null)
  const lockId = useId()
  const activeSetup = data.competition.status === 'SETUP'
  const lockReason = activeSetup ? undefined : data.competition.status === 'JUDGING'
    ? 'The roster is locked while judging is open.' : 'The roster is locked after judging closes.'
  if (section === 'teams' && teamId) {
    const team = data.teams.find(item => item.id === teamId)
    return <>
      <Link className="pr-text-link pr-setup-back" to={teamRosterPath}><ArrowLeft size={16} aria-hidden="true" />Back to team roster</Link>
      {team ? <TeamProfileSummary team={team} showMemberContacts action={
        <TeamEditor key={team.id} team={team} activeSetup={activeSetup} update={update} lockReason={lockReason} />
      } /> : <Panel className="pr-state-note">
        <h1>Team unavailable</h1><p>Check the team roster for the current entries.</p>
      </Panel>}
    </>
  }
  const usedPitches = new Set(data.teams.map(team => team.pitchOrder))
  let nextPitch = 1
  while (usedPitches.has(nextPitch) && nextPitch <= 500) nextPitch++
  const searchTerms = teamSearch.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const reviewCount = data.teams.filter(needsMemberReview).length
  const canFilterReview = reviewCount > 0 && reviewCount < data.teams.length
  const visibleTeamIds = new Set(data.teams.filter(team => {
    if (reviewOnly && canFilterReview && !needsMemberReview(team)) return false
    const searchable = [team.name, team.project, 'Entry ' + (team.registrationEntryId ?? ''), team.registration?.track].join(' ').toLowerCase()
    return searchTerms.every(term => searchable.includes(term))
  }).map(team => team.id))
  const visibleCount = visibleTeamIds.size
  return <div className="pr-setup-page">
    <header className="pr-setup-heading">
      <div className="pr-setup-title">
        <h1>{section === 'teams' ? 'Teams' : 'Judges'}</h1>
        {section === 'teams' && <Badge aria-live="polite">{visibleCount === data.teams.length
          ? `${data.teams.length} ${data.teams.length === 1 ? 'team' : 'teams'}`
          : `Showing ${visibleCount} of ${data.teams.length} teams`}</Badge>}
      </div>
      {lockReason ? <p className="pr-setup-lock"><LockKeyhole size={14} aria-hidden="true" /><span>
        <span id={lockId}>{lockReason}</span>{' '}
        {section === 'teams' ? 'Team details stay editable.' : 'You can still manage sign-in access.'}
      </span></p> : <p>{section === 'teams' ? 'Manage teams and their pitch order.'
        : 'Assign up to three judges and manage their sign-in access.'}</p>}
    </header>
    {section === 'teams' && <>
      <div className="pr-team-roster-toolbar">
        <label className="pr-field pr-team-search">
          <Search size={16} aria-hidden="true" />
          <input ref={teamSearchInput} type="search" aria-label="Search teams" value={teamSearch}
            onChange={event => setTeamSearch(event.target.value)} placeholder="Search name, entry ID or track" />
        </label>
        {canFilterReview && <Button type="button" variant="secondary" className="pr-roster-filter" aria-pressed={reviewOnly}
          onClick={() => setReviewOnly(value => !value)}>Needs review <span>{reviewCount}</span></Button>}
        <div className="pr-team-roster-tools">
          {activeSetup ? <>
            <TeamEditor activeSetup update={update} nextPitch={nextPitch <= 500 ? nextPitch : undefined} />
            <RosterImport preview={preview} update={update} />
          </> : <>
            <Button variant="secondary" disabled aria-describedby={lockId}><LockKeyhole size={16} aria-hidden="true" />Add team</Button>
            <Button variant="secondary" disabled aria-describedby={lockId}><LockKeyhole size={16} aria-hidden="true" />Import</Button>
          </>}
        </div>
      </div>
      {data.teams.length ? <Panel padded={false} className="pr-team-roster-list">
        <table role="table" aria-label="Registered teams" className="pr-team-roster-table" hidden={!visibleCount}>
          <thead role="rowgroup"><tr role="row">
            <th role="columnheader" scope="col" className="pr-roster-order">Pitch</th>
            <th role="columnheader" scope="col" className="pr-roster-team">Team and project</th>
            <th role="columnheader" scope="col" className="pr-roster-lead">Lead</th>
            <th role="columnheader" scope="col" className="pr-roster-members">Members</th>
            <th role="columnheader" scope="col" className="pr-roster-entry-id">Entry ID</th>
            <th role="columnheader" scope="col" className="pr-roster-action-cell"><span className="sr-only">Actions</span></th>
          </tr></thead>
          <tbody role="rowgroup">{data.teams.map(team => <TeamEntry key={team.id} team={team} activeSetup={activeSetup} update={update}
            lockReason={lockReason} hidden={!visibleTeamIds.has(team.id)} />)}</tbody>
        </table>
        {!visibleCount && <div className="pr-team-roster-empty">
            <h2>No matching teams</h2>
            <p>Try another name, entry ID, or track.</p>
            <Button type="button" variant="quiet" onClick={() => {
              setTeamSearch('')
              setReviewOnly(false)
              teamSearchInput.current?.focus()
            }}>Clear filters</Button>
          </div>}
      </Panel> : <Panel className="pr-state-note"><h2>No teams added</h2><p>Add a team or import a roster to prepare the presentation order.</p></Panel>}
    </>}
    {section === 'judges' && <>
      {data.judges.length < 3 && <div className="pr-judge-roster-tools">
        {activeSetup ? <JudgeEditor update={update} /> : <Button variant="secondary" disabled aria-describedby={lockId}>
          <LockKeyhole size={16} aria-hidden="true" />Add judge
        </Button>}
      </div>}
      <div className="pr-judge-seats">{[1, 2, 3].map(seat => {
        const judge = data.judges.find(item => item.seat === seat)
        return <JudgeEntry key={judge?.id ?? seat} seat={seat} judge={judge} lockReason={lockReason} update={update} />
      })}</div>
    </>}
  </div>
}
