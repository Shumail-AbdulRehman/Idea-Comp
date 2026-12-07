import { Check } from 'lucide-react'
import { useEffect, useEffectEvent, useState } from 'react'
import './ui.css'
import './overlay.css'

const toastLifetime = 2_200
const exitDuration = 150

type ToastProps = { message: string | null; onDismiss?: () => void }

function ToastMessage({ message, onDismiss }: ToastProps) {
  const [leaving, setLeaving] = useState(false)
  const [visible, setVisible] = useState(true)
  const dismiss = useEffectEvent(() => {
    setVisible(false)
    onDismiss?.()
  })

  useEffect(() => {
    const exitTimer = setTimeout(() => setLeaving(true), toastLifetime - exitDuration)
    const dismissTimer = setTimeout(() => dismiss(), toastLifetime)
    return () => {
      clearTimeout(exitTimer)
      clearTimeout(dismissTimer)
    }
  }, [])

  if (!visible) return null

  return <div role="status" aria-live="polite" className="pr-toast pr-feedback-toast" data-leaving={leaving || undefined}>
    <Check size={18} aria-hidden="true" />
    {message}
  </div>
}

export function Toast({ message, onDismiss }: ToastProps) {
  return message ? <ToastMessage key={message} message={message} onDismiss={onDismiss} /> : null
}
