import { useId, type Ref } from 'react'
import { Button } from '../../shared/ui/button'
import './event-tracks.css'

export function TrackNameInput({ label, value, onChange, onAdd, disabled, error, inputRef }: {
  label: string
  value: string
  onChange: (value: string) => void
  onAdd: () => void
  disabled?: boolean
  error?: string
  inputRef?: Ref<HTMLInputElement>
}) {
  const id = useId()
  const errorId = id + '-error'
  return <div className="pr-track-fields">
    <div className="pr-track-input">
      <label className="pr-field" htmlFor={id}>{label}
        <input id={id} ref={inputRef} value={value} maxLength={160} disabled={disabled} autoComplete="off"
          aria-invalid={Boolean(error) || undefined} aria-describedby={error ? errorId : undefined}
          onChange={event => onChange(event.target.value)} onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              if (value.trim() && !disabled) onAdd()
            }
          }} />
      </label>
      <Button type="button" variant="secondary" size="large" onClick={onAdd} disabled={disabled || !value.trim()}>Add track</Button>
    </div>
    {error && <p role="alert" id={errorId} className="pr-error">{error}</p>}
  </div>
}
