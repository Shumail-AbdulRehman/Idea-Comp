import type { ReactNode } from 'react'
import './shell.css'

type PageHeadProps = {
  title: string
  help?: ReactNode
  action?: ReactNode
  className?: string
}

export function PageHead({ title, help, action, className }: PageHeadProps) {
  return <header className={className ? `pr-page-head ${className}` : 'pr-page-head'}>
    <div>
      <h1>{title}</h1>
      {help && <div className="pr-page-head-help">{help}</div>}
    </div>
    {action && <div className="pr-page-head-action">{action}</div>}
  </header>
}
