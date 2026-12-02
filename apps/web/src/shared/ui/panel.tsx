import type { ComponentProps } from 'react'
import { cn } from './utils'

export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('pr-panel', className)} {...props} />
}
