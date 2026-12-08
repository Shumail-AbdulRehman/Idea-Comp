import { CircleAlert } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { registeredTeamInput, teamChanges, type Setup } from '@pitchrank/contracts/configuration'
import { businessModelFields } from '@pitchrank/contracts/registration'
import { findTrackName } from '@pitchrank/contracts/tracks'
import { Button } from '../../shared/ui/button'
import { Drawer } from '../../shared/ui/drawer'
import { TeamProfileSummary } from '../team-profile/team-profile'
import { TeamMembersEditor, type MemberRow } from './team-members'
import { BusinessModelFields, fieldText, RegistrationFields, registrationFields, TeamField } from './team-registration-fields'
import type { Update } from './setup'

export function TeamDrawer({ team, tracks, update, nextPitch, editable, startEditing, onClose }: {
  team?: Setup['teams'][number]
  tracks: string[]
  update: Update
  nextPitch?: number
  editable: boolean
  startEditing: boolean
  onClose: () => void
}) {
  const [editing, setEditing] = useState(!team || startEditing)
  const formId = useId()
  const [members, setMembers] = useState<MemberRow[]>(() => team?.members.map((member, id) => ({
    id, name: member.name, sap: member.sap ?? '', email: member.email ?? '',
  })) ?? [])
  const [membersEdited, setMembersEdited] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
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
    const selectedTrack = fieldText(input, 'registration.track')
    const track = findTrackName(tracks, selectedTrack)
    const trackError = tracks.length > 0 && !track && (!team || selectedTrack !== '')
    const teamSize = Number(fieldText(input, 'registration.teamSize'))
    const registrationDetails = Object.fromEntries(registrationFields.map(({ key }) =>
      [key, fieldText(input, 'registration.' + key)]))
    const teamSizeChanged = teamSize !== (team?.registration?.teamSize ?? 0)
    const registrationChanged = teamSizeChanged || registrationFields.some(({ key }) =>
      registrationDetails[key] !== (team?.registration?.[key] ?? ''))
    const registration = !team || registrationChanged
      ? { ...registrationDetails, teamSize, ...(track ? { track } : {}) }
      : track && track !== findTrackName(tracks, team.registration?.track ?? '') ? { track } : undefined
    const businessModel = Object.fromEntries(businessModelFields.map(([key]) => [key, fieldText(input, 'businessModel.' + key)]))
    const businessModelChanged = businessModelFields.some(([key]) => businessModel[key] !== (team?.businessModel?.[key] ?? ''))
    const parsed = (team ? teamChanges : registeredTeamInput).safeParse({
      name: fieldText(input, 'name') || project.slice(0, 100), project,
      description: fieldText(input, 'description'), teamLead: fieldText(input, 'teamLead'), organization: fieldText(input, 'organization'),
      ...(!team || entryId !== (team.registrationEntryId ?? '') ? { registrationEntryId: entryId } : {}),
      ...(registration ? { registration } : {}),
      ...(!team || businessModelChanged ? { businessModel } : {}),
      ...(!team || membersEdited ? { members: members.map(({ name, sap, email }) => ({ name, sap, email })) } : {}),
      ...(!team || pitchOrder !== team.pitchOrder ? { pitchOrder } : {}),
      ...(!team || active !== team.active ? { active } : {}),
    })
    if (!parsed.success || trackError) {
      const fields: Record<string, string> = {}
      if (trackError) fields['registration.track'] = 'Choose a track from this event’s list.'
      for (const issue of parsed.success ? [] : parsed.error.issues) {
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
    if ((membersEdited || teamSizeChanged) && team && (team.registration?.teamSize !== undefined || registrationChanged) && members.length + 1 !== teamSize) {
      reportError('Review the team size.', { 'registration.teamSize': 'The team size must match the lead and the members listed below.' })
      return
    }
    setError('')
    setFieldErrors({})
    setBusy(true)
    try {
      await update(team ? '/teams/' + team.id : '/teams', team ? 'PATCH' : 'POST', parsed.data)
      onClose()
    } catch (failure) { reportError(failure instanceof Error ? failure.message : 'Could not save the team.') }
    finally { setBusy(false) }
  }
  const firstError = Object.keys(fieldErrors)[0]
  const label = team ? 'Save team details' : 'Add team'
  return <Drawer title={team?.name ?? 'Add team'} pending={busy} onClose={onClose}
    chip={team && <span className="pr-roster-pitch">{String(team.pitchOrder).padStart(2, '0')}</span>}
    meta={team && [team.registrationEntryId, team.project !== team.name && team.project, !editing && team.registration?.track].filter(Boolean).join(' · ')}
    actions={<>
      {team && editable && <Button variant="secondary" size="large" disabled={busy} onClick={async () => {
        setBusy(true)
        try {
          await update('/teams/' + team.id, 'PATCH', { active: !team.active })
          onClose()
        } catch (failure) {
          reportError(failure instanceof Error ? failure.message : 'Could not update the roster.')
        } finally { setBusy(false) }
      }}>{team.active ? 'Deactivate' : 'Activate'}</Button>}
      <div className="pr-roster-footer">
        <Button type="button" size="large" variant="secondary" disabled={busy} onClick={onClose}>{editable ? 'Cancel' : 'Done'}</Button>
        {editable && (editing ? <Button type="submit" size="large" form={formId} disabled={busy}>{busy ? 'Saving…' : label}</Button>
          : <Button type="button" size="large" disabled={busy} onClick={event => {
            // This button becomes the form's submit button when editing starts.
            event.preventDefault()
            setEditing(true)
          }}>Edit team details</Button>)}
      </div>
    </>}>
    {(!editing || !editable) && team ? <>
      <TeamProfileSummary team={team} showMemberContacts />
      {error && <p className="pr-error" role="alert">{error}</p>}
    </> :
    <form id={formId} aria-label={team ? 'Edit ' + team.name : 'New team'} className="pr-setup-form" noValidate
      onSubmit={event => void submit(event)} onChange={event => {
        const control = event.target
        if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement) || !fieldErrors[control.name]) return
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
      <RegistrationFields team={team} tracks={tracks} nextPitch={nextPitch} activeSetup errors={fieldErrors} disabled={busy} />
      <TeamMembersEditor rows={members} onChange={rows => { setMembers(rows); setMembersEdited(true) }}
        required={!team || membersEdited} disabled={busy} errors={fieldErrors} legacyNotes={team?.legacyMemberNotes} />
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
    </form>}
  </Drawer>
}
