import { ArrowLeft, ArrowUpRight, Copy, FileUp, Plus, Search } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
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
const labels = { teams: 'Team roster', judges: 'Judge assignments' }
const subtitles = {
  teams: 'Manage teams and open their project profiles.',
  judges: 'Manage judge sign-in access and assignments.',
}

function text(data: FormData, field: string) { return String(data.get(field) ?? '') }

function ConfirmAction({ label, title, description, action, disabled, destructive = false }: {
  label: string
  title: string
  description: string
  action: () => Promise<void>
  disabled?: boolean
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
    <Button variant="quiet" type="button" disabled={disabled} className={destructive ? 'pr-setup-danger' : undefined}
      onClick={() => { setError(''); dialog.current?.showModal() }}>{label}</Button>
    <dialog ref={dialog} className="pr-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
      onCancel={event => { if (busy) event.preventDefault() }}>
      <form onSubmit={event => void confirm(event)}>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {error && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-dialog-actions">
          <Button variant="quiet" type="button" disabled={busy} autoFocus onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={busy} className={destructive ? 'pr-setup-danger-confirm' : undefined}>{busy ? 'Working…' : label}</Button>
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
  return <details className="pr-panel pr-setup-section pr-team-csv">
    <summary className="pr-button pr-button-quiet"><FileUp size={16} aria-hidden="true" />Import team roster from CSV</summary>
    <p>Use the columns <code>name</code>, <code>project</code>, and <code>pitchOrder</code>. Optional columns are <code>description</code>, <code>teamLead</code>, <code>organization</code>, and <code>members</code>.</p>
    <p>In the members column, use a CSV-quoted JSON array with <code>name</code>, <code>sap</code>, and <code>email</code> for each person.</p>
    <label className="pr-field">Choose a CSV file<input type="file" accept=".csv,text/csv" onChange={async event => {
      const file = event.target.files?.[0]
      if (!file) return
      if (file.size > 150_000) { setError('Choose a CSV file smaller than 150 KB.'); return }
      setCsv(await file.text())
      setError('')
    }} /></label>
    <label className="pr-field">CSV content<textarea value={csv} onChange={event => setCsv(event.target.value)} rows={5} maxLength={150000} /></label>
    <Button variant="quiet" disabled={!csv.trim() || busy} onClick={() => void run('preview')}>Preview roster</Button>
    {error && <p role="alert" className="pr-error">{error}</p>}
    {current && <div className="pr-csv-preview">
      {current.errors.length ? <ul role="alert">{current.errors.map(({ row, message }) => <li key={row}>Row {row || 'check'}: {message}</li>)}</ul> : <>
        <h3>{current.rows.length} valid teams. Importing replaces the current setup roster.</h3>
        <ul>{current.rows.map(team => <li key={team.pitchOrder}>{team.pitchOrder}. {team.name} · {team.project}</li>)}</ul>
        <Button disabled={busy} onClick={() => void run('import')}>Replace roster</Button>
      </>}
    </div>}
  </details>
}

function needsMemberReview(team: Setup['teams'][number]) {
  const notes = team.legacyMemberNotes?.trim()
  if (!notes) return false
  const size = team.registration?.teamSize
  return team.members.some(member => !member.sap || !member.email)
    || (size !== undefined && team.members.length + 1 !== size)
    || (size === 1 && !/^(?:n\/?a|none|no(?: additional (?:team )?members?)?|nil|not applicable|[-–—.]+)[.!]?$/i.test(notes))
}

function TeamEditor({ activeSetup, team, update, nextPitch }: {
  activeSetup: boolean
  team?: Setup['teams'][number]
  update: Update
  nextPitch?: number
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
  return <details className={team ? 'pr-roster-editor' : 'pr-panel pr-setup-section pr-team-create'}>
    <summary className={team ? undefined : 'pr-button pr-button-primary'}>{team
      ? 'Edit team details' : <><Plus size={17} aria-hidden="true" />Add a team</>}</summary>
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
        <p id={feedbackTitle} className="pr-error">{error}</p>
        {firstError && <button className="pr-text-link" type="button" onClick={event => {
          const control = event.currentTarget.form?.elements.namedItem(firstError)
          if (!(control instanceof HTMLElement)) return
          const section = control.closest('details')
          if (section) section.open = true
          control.focus()
        }}>Go to first field</button>}
      </div>}
      <RegistrationFields team={team} nextPitch={nextPitch} activeSetup={activeSetup} errors={fieldErrors} disabled={busy} />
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
      {team && activeSetup && <label className="pr-setup-check"><input name="active" type="checkbox" defaultChecked={team.active} /> Active on the roster</label>}
      {!team && <input name="active" type="hidden" value="true" />}
      <div className="pr-setup-actions pr-setup-wide">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : team ? 'Save team details' : 'Add team'}</Button>
        {status && <p role="status">{status}</p>}
      </div>
    </form>
    {team && activeSetup && <div className="pr-setup-account-actions">
      <ConfirmAction label="Remove team" title={'Remove ' + team.name + '?'}
        description="This team will be removed from the roster."
        action={() => update('/teams/' + team.id, 'DELETE')} disabled={busy} destructive />
    </div>}
  </details>
}

function TeamEntry({ team, activeSetup, update, hidden }: {
  team: Setup['teams'][number]
  activeSetup: boolean
  update: Update
  hidden: boolean
}) {
  return <article className="pr-team-roster-row" aria-label={team.name} hidden={hidden}>
    <header className="pr-roster-header">
      <div className="pr-roster-heading">
        <span className="pr-roster-pitch"><small>Pitch</small>{String(team.pitchOrder).padStart(2, '0')}</span>
        <div>
          <h2>{team.name}</h2>
          {team.project !== team.name && <p>{team.project}</p>}
          {(team.registrationEntryId || team.registration?.track) && <p className="pr-team-roster-meta">
            {team.registrationEntryId && <span>Entry {team.registrationEntryId}</span>}
            {team.registration?.track && <span>{team.registration.track}</span>}
          </p>}
        </div>
      </div>
      <div className="pr-roster-actions">
        {!team.active && <Badge>Inactive</Badge>}
        {needsMemberReview(team) && <Badge tone="draft">Member details need review</Badge>}
        <Button asChild variant="quiet"><Link
          to={teamRosterPath + '?team=' + encodeURIComponent(team.id)}
          aria-label={'View profile for ' + team.name}
        >View profile<ArrowUpRight size={15} aria-hidden="true" /></Link></Button>
      </div>
    </header>
    <TeamEditor team={team} activeSetup={activeSetup} update={update} />
  </article>
}

function JudgeEditor({ activeSetup, judge, update }: { activeSetup: boolean; judge?: Setup['judges'][number]; update: Update }) {
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const input = new FormData(form)
    const displayName = text(input, 'displayName').trim()
    const password = text(input, 'password')
    const parsed = judge
      ? judgeChanges.safeParse({ displayName, ...(password ? { password } : {}) })
      : judgeInput.safeParse({ displayName, password })
    setStatus('')
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.path[0] === 'password'
        ? 'Use a password of at least 12 characters and at most 72 bytes.'
        : 'Enter the judge’s name.')
      return
    }
    if (password && judge && !window.confirm('Change this judge’s password and sign them out?')) return
    setError('')
    setBusy(true)
    try {
      await update(judge ? '/judges/' + judge.id : '/judges', judge ? 'PATCH' : 'POST', parsed.data)
      const passwordField = form.elements.namedItem('password')
      if (passwordField instanceof HTMLInputElement) passwordField.value = ''
      if (!judge) form.reset()
      setStatus(judge ? 'Judge details saved.' : 'Judge added.')
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not save the judge.') }
    finally { setBusy(false) }
  }
  const accountAction = judge?.active ? 'Disable account' : 'Enable account'
  return <details className={judge ? 'pr-roster-editor' : 'pr-panel pr-setup-section pr-setup-create'}>
    <summary>{judge ? 'Manage account' : <><Plus size={17} aria-hidden="true" />Add a judge</>}</summary>
    <form aria-label={judge ? "Edit " + judge.displayName : "New judge"} className="pr-setup-form" onSubmit={event => void submit(event)}>
      <label className="pr-field">Judge name<input name="displayName" defaultValue={judge?.displayName} required maxLength={100} /></label>
      <label className="pr-field">
        {judge ? 'New password (optional)' : 'Password'}
        <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required={!judge} />
        {!judge && <small>Use at least 12 characters.</small>}
      </label>
      {error && <p role="alert" className="pr-error pr-setup-wide">{error}</p>}
      <div className="pr-setup-actions pr-setup-wide">
        <Button type="submit" disabled={busy}>{busy ? 'Saving…' : judge ? 'Save judge details' : 'Add judge'}</Button>
        {status && <p role="status">{status}</p>}
      </div>
    </form>
    {judge && <div className="pr-setup-account-actions">
      <ConfirmAction label={accountAction} title={accountAction + ' for ' + judge.displayName + '?'}
        description={judge.active ? 'The judge will be signed out and their submitted evaluations will still count.' : 'The judge can sign in again with their existing credentials.'}
        action={() => update('/judges/' + judge.id, 'PATCH', { active: !judge.active })} disabled={busy} />
      {activeSetup && <ConfirmAction label="Remove judge" title={'Remove ' + judge.displayName + '?'}
        description="This removes the judge from the competition and frees a place on the panel."
        action={() => update('/judges/' + judge.id, 'DELETE')} disabled={busy} destructive />}
    </div>}
  </details>
}

function JudgeLoginId({ loginId }: { loginId: string }) {
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(loginId)
      setMessage('Judge ID copied.')
    } catch {
      setMessage('Select the ID to copy it.')
    }
  }
  return <div className="pr-judge-login-id">
    <p><span>Judge ID</span> <strong>{loginId}</strong></p>
    <Button variant="quiet" type="button" aria-label="Copy judge ID" className="pr-copy-id" onClick={() => void copy()}>
      <Copy size={16} aria-hidden="true" />
    </Button>
    {message && <small role="status">{message}</small>}
  </div>
}

function JudgeEntry({ judge, activeSetup, update }: { judge: Setup['judges'][number]; activeSetup: boolean; update: Update }) {
  return <article className="pr-panel pr-roster-entry" aria-label={judge.displayName}>
    <header className="pr-roster-header">
      <div className="pr-roster-heading"><div><h2>{judge.displayName}</h2>{judge.loginId && <JudgeLoginId loginId={judge.loginId} />}</div></div>
      <Badge tone={judge.active ? 'good' : 'neutral'}>{judge.active ? 'Access enabled' : 'Access disabled'}</Badge>
    </header>
    <JudgeEditor judge={judge} activeSetup={activeSetup} update={update} />
  </article>
}

export function OrganizerRosterPage({ data, section, teamId, update, preview }: {
  data: Setup; section: RosterSection; teamId?: string; update: Update; preview(csv: string): Promise<CsvReview>
}) {
  const [teamSearch, setTeamSearch] = useState('')
  const [reviewOnly, setReviewOnly] = useState(false)
  const teamSearchInput = useRef<HTMLInputElement>(null)
  const activeSetup = data.competition.status === 'SETUP'
  if (section === 'teams' && teamId) {
    const team = data.teams.find(item => item.id === teamId)
    return <>
      <Link className="pr-text-link pr-setup-back" to={teamRosterPath}><ArrowLeft size={16} aria-hidden="true" />Back to team roster</Link>
      {team ? <TeamProfileSummary team={team} showMemberContacts /> : <Panel className="pr-state-note">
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
  return <>
    <header className="pr-heading"><div><h1 className="pr-title">{labels[section]}</h1><p>{subtitles[section]}</p></div></header>
    {!activeSetup && <Panel className="pr-state-note">
      <h2>{section === 'teams' ? 'Roster and pitch order are locked' : 'Judge assignments are locked'}</h2>
      <p>{section === 'teams' ? 'You can still update team details.' : 'You can still enable or disable sign-in access.'}</p>
    </Panel>}
    {section === 'teams' && <>
      {activeSetup && <div className="pr-team-roster-tools">
        <TeamEditor activeSetup update={update} nextPitch={nextPitch <= 500 ? nextPitch : undefined} />
        <RosterImport preview={preview} update={update} />
      </div>}
      {data.teams.length ? <Panel aria-label="Registered teams" className="pr-team-roster-list">
        <div className="pr-team-roster-toolbar">
          <label className="pr-field">
            Search teams
            <span className="pr-team-search">
              <Search size={17} aria-hidden="true" />
              <input ref={teamSearchInput} type="search" value={teamSearch} onChange={event => setTeamSearch(event.target.value)} placeholder="Name, entry ID, or track" />
            </span>
          </label>
          <div className="pr-team-roster-filter">
            <p aria-live="polite">{visibleCount === data.teams.length
              ? `${data.teams.length} ${data.teams.length === 1 ? 'team' : 'teams'}`
              : `Showing ${visibleCount} of ${data.teams.length} teams`}</p>
            {canFilterReview && <Button type="button" variant="quiet" aria-pressed={reviewOnly} onClick={() => setReviewOnly(value => !value)}>
              Needs review <span>{reviewCount}</span>
            </Button>}
          </div>
        </div>
        {data.teams.map(team => <TeamEntry key={team.id} team={team} activeSetup={activeSetup} update={update} hidden={!visibleTeamIds.has(team.id)} />)}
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
      {activeSetup && (data.judges.length < 3 ? <JudgeEditor activeSetup update={update} /> : <Panel className="pr-state-note"><p>All three panel places are assigned.</p></Panel>)}
      {data.judges.map(judge => <JudgeEntry key={judge.id} judge={judge} activeSetup={activeSetup} update={update} />)}
      {data.judges.length === 0 && <Panel className="pr-state-note"><h2>No judges added</h2><p>Add a judge to generate their sign-in ID.</p></Panel>}
    </>}
  </>
}
