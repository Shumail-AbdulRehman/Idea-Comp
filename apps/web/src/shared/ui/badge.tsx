import type { ComponentProps } from 'react'
import { cn } from './utils'

type BadgeProps = ComponentProps<'span'> & { tone?: 'neutral' | 'good' | 'draft' | 'stage'; dot?: boolean }

export function Badge({ tone = 'neutral', dot, className, children, ...props }: BadgeProps) {
  return (
    <span className={cn('pr-badge', 'pr-badge-' + tone, className)} {...props}>
      {dot && <span className="pr-dot" aria-hidden="true" />}
      {children}
    </span>
  )
}
