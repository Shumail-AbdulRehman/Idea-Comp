import { useId } from 'react'
import { CircleAlert } from 'lucide-react'
import { businessModelFields } from '@pitchrank/contracts/registration'
import type { Setup } from '@pitchrank/contracts/configuration'
import { findTrackName } from '@pitchrank/contracts/tracks'

type Team = Setup['teams'][number]
type Errors = Record<string, string>

export const registrationFields = [
  { key: 'leadSap', label: 'SAP ID / Reg No.', limit: 100 },
  { key: 'leadEmail', label: 'Lead email address', type: 'email', limit: 254 },
  { key: 'leadPhone', label: 'WhatsApp / Phone', type: 'tel', limit: 100 },
  { key: 'degreeProgram', label: 'Degree program', limit: 180 },
  { key: 'semester', label: 'Semester', limit: 80 },
] as const

export function fieldText(data: FormData, key: string) {
  return String(data.get(key) ?? '').trim()
}

export function FieldError({ id, children }: { id: string; children: string }) {
  return <small id={id} className="pr-field-error"><CircleAlert size={14} aria-hidden="true" />{children}</small>
}

export function TeamField({ name, label, value, error, hint, type, limit, required, disabled, multiline, wide, reasonId, autoComplete }: {
  name: string
  label: string
  value?: string | number | null
  error?: string
  hint?: string
  type?: 'number' | 'email' | 'tel' | 'password'
  limit: number
  required?: boolean
  disabled?: boolean
  multiline?: boolean
  wide?: boolean
  reasonId?: string
  autoComplete?: string
}) {
  const id = useId()
  const descriptionId = error || hint ? id + '-help' : undefined
  const control = {
    id, name, required, disabled,
    defaultValue: value ?? undefined,
    'aria-invalid': error ? true as const : undefined,
    'aria-describedby': [descriptionId, reasonId].filter(Boolean).join(' ') || undefined,
  }
  return <div className={wide ? 'pr-field pr-setup-wide' : 'pr-field'}>
    <label htmlFor={id}>{label}</label>
    {multiline ? <textarea {...control} rows={3} maxLength={limit} /> : <input {...control} type={type} autoComplete={autoComplete}
      maxLength={type === 'number' ? undefined : limit} min={type === 'number' ? 1 : undefined}
      max={type === 'number' ? limit : undefined} />}
    {error ? <FieldError id={id + '-help'}>{error}</FieldError>
      : hint && <small id={descriptionId}>{hint}</small>}
  </div>
}

export function RegistrationFields({ team, tracks, nextPitch, activeSetup, errors, disabled, lockId }: {
  team?: Team
  tracks: string[]
  nextPitch?: number
  activeSetup: boolean
  errors: Errors
  disabled: boolean
  lockId?: string
}) {
  const trackId = useId()
  const trackError = errors['registration.track']
  const currentTrack = findTrackName(tracks, team?.registration?.track ?? '')

  return <fieldset className="pr-team-form-section pr-setup-wide" disabled={disabled}>
    <legend>Registration</legend>
    <div className="pr-setup-form">
      <TeamField name="project" label="Project title" value={team?.project} required limit={180} error={errors.project} wide />
      <TeamField name="registrationEntryId" label="Entry ID" value={team?.registrationEntryId} required={!team}
        disabled={!activeSetup} reasonId={lockId} limit={80} error={errors.registrationEntryId} />
      <TeamField name="pitchOrder" label="Pitch number" value={team?.pitchOrder ?? nextPitch} required={activeSetup}
        disabled={!activeSetup} reasonId={lockId} type="number" limit={500} error={errors.pitchOrder} />
      {tracks.length > 0 && <div className="pr-field">
        <label htmlFor={trackId}>Selected track</label>
        <select id={trackId} name="registration.track" required={!team} defaultValue={currentTrack ?? ''}
          aria-invalid={trackError ? true : undefined} aria-describedby={trackError ? trackId + '-help' : undefined}>
          <option value="" disabled>Choose a track</option>
          {tracks.map(track => <option key={track} value={track}>{track}</option>)}
        </select>
        {trackError && <FieldError id={trackId + '-help'}>{trackError}</FieldError>}
      </div>}
      <TeamField name="registration.teamSize" label="Team size" value={team?.registration?.teamSize} type="number"
        limit={21} error={errors['registration.teamSize']} required={!team} hint="Include the team lead." />
      <TeamField name="teamLead" label="Team lead" value={team?.teamLead} limit={team ? 2000 : 100} error={errors.teamLead} required={!team} wide />
      {registrationFields.map(field => <TeamField key={field.key} name={'registration.' + field.key}
        label={field.label} value={team?.registration?.[field.key]} type={'type' in field ? field.type : undefined}
        limit={field.limit} error={errors['registration.' + field.key]} required={!team} />)}
    </div>
  </fieldset>
}

export function BusinessModelFields({ team, errors, disabled }: { team?: Team; errors: Errors; disabled: boolean }) {
  return <fieldset className="pr-team-form-section pr-setup-wide" disabled={disabled}>
    <legend>Business model</legend>
    <div className="pr-setup-form">
      {businessModelFields.map(([key, label]) => <TeamField key={key} name={'businessModel.' + key}
        label={label} value={team?.businessModel?.[key]} error={errors['businessModel.' + key]}
        required={!team} limit={12000} multiline />)}
    </div>
  </fieldset>
}
