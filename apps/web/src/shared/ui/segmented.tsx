import type { ReactNode } from 'react'
import { cn } from './utils'
import './ui.css'

type SegmentedProps<Value extends string> = {
  label: string
  options: readonly { value: Value; label: ReactNode; disabled?: boolean }[]
  value: Value
  onChange: (value: Value) => void
  className?: string
}

export function Segmented<Value extends string>({ label, options, value, onChange, className }: SegmentedProps<Value>) {
  return <div role="group" aria-label={label} className={cn('pr-segmented', className)}>
    {options.map(option => <button
      key={option.value}
      type="button"
      className="pr-segment"
      disabled={option.disabled}
      aria-pressed={option.value === value}
      onClick={() => onChange(option.value)}
    >{option.label}</button>)}
  </div>
}
