import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Button } from './button'
import { X } from 'lucide-react'
import './overlay.css'

type DialogProps = {
  title: ReactNode
  children: ReactNode
  actions?: ReactNode
  open?: boolean
  pending?: boolean
  onClose: () => void
}
type OverlayProps = DialogProps & { drawer?: boolean; chip?: ReactNode; meta?: ReactNode }

export function Overlay({ title, children, actions, open = true, pending = false, onClose, drawer, chip, meta }: OverlayProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = ref.current
    if (!open || !element) return
    const trigger = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [open])

  return <dialog ref={ref} className="pr-overlay" data-drawer={drawer || undefined}
    aria-labelledby={titleId} aria-busy={pending || undefined}
    onCancel={event => {
      event.preventDefault()
      if (!pending) onClose()
    }}>
    {open && <>
      <header className="pr-overlay-head">
        <div>
          {chip}
          <h2 id={titleId}>{title}</h2>
          {meta && <div className="pr-overlay-meta">{meta}</div>}
        </div>
        <Button variant="quiet" className="pr-overlay-close" type="button" aria-label="Close" disabled={pending} onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </Button>
      </header>
      <div className="pr-overlay-body">{children}</div>
      {actions && <footer className="pr-overlay-actions">{actions}</footer>}
    </>}
  </dialog>
}

export function Dialog(props: DialogProps) {
  return <Overlay {...props} />
}
