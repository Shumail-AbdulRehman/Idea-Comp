import { Plus, Trash2 } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'
import { Button } from '../../shared/ui/button'
import { FieldError } from './team-registration-fields'

export interface MemberRow {
  id: number
  name: string
  sap: string
  email: string
}

export function TeamMembersEditor({ rows, onChange, required, disabled, errors, legacyNotes, reviewNeeded }: {
  rows: MemberRow[]
  onChange: (rows: MemberRow[]) => void
  required: boolean
  disabled: boolean
  errors: Record<string, string>
  legacyNotes?: string | null
  reviewNeeded: boolean
}) {
  const nextId = useRef(rows.length)
  const nextFocus = useRef<number | 'add' | null>(null)
  const fieldset = useRef<HTMLFieldSetElement>(null)
  const add = useRef<HTMLButtonElement>(null)
  const fieldId = useId()

  useLayoutEffect(() => {
    if (nextFocus.current === 'add') add.current?.focus()
    else if (nextFocus.current !== null) fieldset.current?.querySelector<HTMLElement>(
      '[data-member-name="' + nextFocus.current + '"]',
    )?.focus()
    nextFocus.current = null
  }, [rows])

  function change(id: number, field: 'name' | 'sap' | 'email', value: string) {
    onChange(rows.map(row => row.id === id ? { ...row, [field]: value } : row))
  }

  return <fieldset className="pr-team-form-section pr-team-members pr-setup-wide" ref={fieldset} disabled={disabled}>
    <legend>Team members</legend>
    <p>List additional members here. The lead is already included in Registration.</p>
    {legacyNotes && <details className="pr-team-form-notes">
      <summary>{reviewNeeded ? 'Review imported member notes' : 'Imported member notes'}</summary>
      <p>{legacyNotes}</p>
    </details>}
    {rows.map((row, index) => <div className="pr-member-row" role="group" aria-label={'Member ' + (index + 1)} key={row.id}>
      {([
        { field: 'name', label: 'Name', limit: 100 },
        { field: 'sap', label: 'SAP ID', limit: 100 },
        { field: 'email', label: 'Email address', limit: 254 },
      ] as const).map(({ field, label, limit }) => {
        const id = fieldId + '-' + row.id + '-' + field
        const name = 'members.' + index + '.' + field
        const error = errors[name]
        return <div className="pr-field" key={field}>
          <label htmlFor={id}>{label}</label>
          <input id={id} name={name} type={field === 'email' ? 'email' : 'text'} maxLength={limit}
            required={field === 'name' || required || Boolean(row[field])} value={row[field]}
            data-member-name={field === 'name' ? row.id : undefined} aria-invalid={error ? true : undefined}
            aria-describedby={error ? id + '-error' : undefined} onChange={event => change(row.id, field, event.target.value)} />
          {error && <FieldError id={id + '-error'}>{error}</FieldError>}
        </div>
      })}
      <Button variant="quiet" type="button" aria-label={'Remove member ' + (index + 1)} className="pr-member-remove"
        onClick={() => {
          nextFocus.current = rows[index + 1]?.id ?? rows[index - 1]?.id ?? 'add'
          onChange(rows.filter(value => value.id !== row.id))
        }}><Trash2 size={16} aria-hidden="true" /></Button>
    </div>)}
    {rows.length < 20 && <Button variant="quiet" type="button" ref={add} onClick={() => {
      const id = nextId.current++
      nextFocus.current = id
      onChange([...rows, { id, name: '', sap: '', email: '' }])
    }}><Plus size={16} aria-hidden="true" />Add member</Button>}
  </fieldset>
}
