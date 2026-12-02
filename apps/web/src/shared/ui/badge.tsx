import type { ComponentProps } from 'react'
import { cn } from './utils'
import './ui.css'

const badgeTones = {
  neutral: 'pr-badge-neutral',
  ok: 'pr-badge-ok',
  warn: 'pr-badge-warn',
  live: 'pr-badge-live',
  good: 'pr-badge-ok',
  draft: 'pr-badge-warn',
  stage: 'pr-badge-stage',
}

type BadgeProps = ComponentProps<'span'> & { tone?: keyof typeof badgeTones; dot?: boolean }

export function Badge({ tone = 'neutral', dot, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn('pr-badge', badgeTones[tone], className)} {...props}>
      {dot && <span className="pr-dot" aria-hidden="true" />}
      {children}
    </span>
  )
}
