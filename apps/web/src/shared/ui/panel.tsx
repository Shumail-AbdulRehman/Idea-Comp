import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from './utils'
import './ui.css'

type PanelProps = ComponentProps<'section'> & {
  heading?: ReactNode
  action?: ReactNode
  padded?: boolean
}

export function Panel({ heading, action, padded = true, children, className, ...props }: PanelProps) {
  const headingId = useId()
  const hasHeading = heading != null

  return <section
    aria-labelledby={hasHeading && !props['aria-label'] ? headingId : undefined}
    className={cn('pr-panel', padded && 'pr-panel-padded', className)}
    {...props}
  >
    {(hasHeading || action != null) && <header className="pr-panel-header">
      {hasHeading && <h2 id={headingId}>{heading}</h2>}
      {action != null && <div className="pr-panel-action">{action}</div>}
    </header>}
    {children}
  </section>
}
