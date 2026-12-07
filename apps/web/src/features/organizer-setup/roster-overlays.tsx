import { useState, type ReactNode } from 'react'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'

export type Confirmation = {
  title: string
  message: ReactNode
  label: string
  run: () => Promise<unknown>
  destructive?: boolean
  blocked?: string
  onFailure?: (error: unknown) => boolean
}

export function RosterConfirmation({ action, onClose }: { action: Confirmation; onClose: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function confirm() {
    if (busy || action.blocked) return
    setBusy(true)
    setError('')
    try {
      await action.run()
      onClose()
    } catch (failure) {
      if (!action.onFailure?.(failure)) setError(failure instanceof Error ? failure.message : 'Could not complete this action. Try again.')
    } finally {
      setBusy(false)
    }
  }
  return <Dialog title={action.title} pending={busy} onClose={onClose} actions={<>
    <Button variant="secondary" size="large" type="button" disabled={busy} onClick={onClose}>Cancel</Button>
    <Button variant={action.destructive ? 'danger' : 'primary'} size="large" type="button" disabled={busy || Boolean(action.blocked)}
      onClick={() => void confirm()}>{busy ? 'Working…' : action.label}</Button>
  </>}>
    <p>{action.message}</p>
    {action.blocked && <p className="pr-roster-note">{action.blocked}</p>}
    {error && <p className="pr-error" role="alert">{error}</p>}
  </Dialog>
}
