import { useEffect, useId, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './button'
import './overlay.css'

type MenuItem = {
  id: string
  label: ReactNode
  onSelect: () => void
  disabledReason?: string
  danger?: boolean
  separator?: boolean
}

type MenuProps = {
  trigger: ReactNode
  items: readonly MenuItem[]
  align?: 'start' | 'end'
  triggerProps?: Omit<ComponentProps<typeof Button>, 'asChild' | 'children' | 'ref' | 'onClick' | 'onKeyDown'>
}

export function Menu({ trigger, items, align = 'start', triggerProps }: MenuProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const startAtEnd = useRef(false)

  function close(restoreFocus = true) {
    setOpen(false)
    if (restoreFocus) button.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const choices = list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]')
    const first = choices?.[startAtEnd.current ? choices.length - 1 : 0]
    const initialFocus = first ?? list.current
    initialFocus?.focus()

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false)
        button.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const choices = Array.from(list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    const index = choices.indexOf(document.activeElement as HTMLElement)

    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
      return
    }
    if (event.key === 'Tab') {
      close()
      return
    }
    if (!choices.length) return
    const targets: Record<string, number> = {
      ArrowDown: (index + 1) % choices.length,
      ArrowUp: (index - 1 + choices.length) % choices.length,
      Home: 0,
      End: choices.length - 1,
    }
    const next = targets[event.key]
    if (next === undefined) return
    event.preventDefault()
    choices[next]?.focus()
  }

  return <div className="pr-menu" ref={root}>
    <Button {...triggerProps} ref={button} id={id} type="button" aria-haspopup="menu" aria-expanded={open}
      aria-controls={open ? id + '-list' : undefined}
      onClick={() => {
        startAtEnd.current = false
        if (open) close()
        else setOpen(true)
      }}
      onKeyDown={event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
        event.preventDefault()
        startAtEnd.current = event.key === 'ArrowUp'
        setOpen(true)
      }}>{trigger}</Button>
    {open && <div className="pr-menu-list" data-align={align} id={id + '-list'} role="menu"
      aria-labelledby={id} ref={list} tabIndex={-1} onKeyDown={moveFocus}>
      {items.map(item => <div key={item.id} role="presentation">
        {item.separator && <div className="pr-menu-separator" role="separator" />}
        <Button type="button" variant="quiet" className="pr-menu-item" role="menuitem" tabIndex={-1}
          aria-labelledby={id + '-label-' + item.id}
          aria-describedby={item.disabledReason ? id + '-reason-' + item.id : undefined}
          aria-disabled={item.disabledReason ? true : undefined} data-danger={item.danger || undefined}
          onClick={() => {
            if (item.disabledReason) return
            close()
            item.onSelect()
          }}>
          <span id={id + '-label-' + item.id}>{item.label}</span>
          {item.disabledReason && <span className="pr-menu-reason" id={id + '-reason-' + item.id}>{item.disabledReason}</span>}
        </Button>
      </div>)}
    </div>}
  </div>
}
