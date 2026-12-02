import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { credentialsSchema } from '@pitchrank/contracts/session'
import { ApiError } from '../../shared/http/client'
import { Button } from '../../shared/ui/button'
import { login, sessionKey } from './session-api'
import './session.css'

const pitches = Array.from({ length: 14 }, (_, index) => index + 1)
const errorId = 'pitchrank-sign-in-error'

export function SignIn({ authenticate = login }: { authenticate?: typeof login }) {
  const [invalidInput, setInvalidInput] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<{ identifier: string; password: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signin = useMutation({
    mutationFn: (input: { identifier: string; password: string }) => authenticate(input.identifier, input.password),
    onError: () => form.setFocus('identifier'),
    onSuccess: session => {
      queryClient.clear()
      queryClient.setQueryData(sessionKey, session)
      void navigate(session.user.role === 'JUDGE' ? '/judge' : '/organizer', { replace: true })
    },
  })

  const submit = form.handleSubmit(input => {
    if (signin.isPending) return
    const credentials = credentialsSchema.safeParse(input)
    if (!credentials.success) {
      signin.reset()
      setInvalidInput(true)
      form.setFocus('identifier')
      return
    }
    setInvalidInput(false)
    signin.mutate(credentials.data)
  })

  const apiError = signin.error instanceof ApiError ? signin.error : null
  const invalidCredentials = invalidInput || apiError?.code === 'INVALID_CREDENTIALS' || apiError?.code === 'INVALID_CREDENTIALS_INPUT'

  return (
    <main className="pr-signin">
      <section className="pr-signin-event" aria-labelledby="pitchrank-event-name">
        <div className="pr-signin-brand">
          <span className="pr-signin-mark" aria-hidden="true"><i /><i /><i /></span>
          PitchRank
        </div>
        <div className="pr-signin-edition">
          <h1 id="pitchrank-event-name">RIXON 26</h1>
          <p>Software entry · Judging desk</p>
        </div>
        <ol className="pr-signin-pitches" aria-hidden="true">
          {pitches.map(pitch => <li key={pitch}>{String(pitch).padStart(2, '0')}</li>)}
        </ol>
      </section>
      <section className="pr-signin-panel" aria-labelledby="pitchrank-sign-in-title">
        <form onSubmit={submit} className="pr-signin-form" aria-labelledby="pitchrank-sign-in-title">
          <h2 id="pitchrank-sign-in-title">Sign in</h2>
          <p className="pr-signin-intro">Judges use the ID from the organizer. Organizers use their email.</p>
          <div className="pr-signin-field">
            <label htmlFor="pitchrank-identifier">Judge ID or email</label>
            <input {...form.register('identifier')} id="pitchrank-identifier" type="text" autoComplete="username"
              autoCapitalize="none" spellCheck={false} required maxLength={254} placeholder="PR-7C41A09E2B3D"
              aria-invalid={invalidCredentials || undefined} aria-describedby={invalidCredentials ? errorId : undefined} />
          </div>
          <div className="pr-signin-field pr-signin-password">
            <label htmlFor="pitchrank-password">Password</label>
            <div>
              <input {...form.register('password')} id="pitchrank-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required maxLength={72} />
              <button type="button" className="pr-signin-reveal" aria-controls="pitchrank-password" aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(value => !value)}>
                {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>
          {(invalidCredentials || signin.error) && (
            <p className="pr-signin-error" id={errorId} role="alert">
              <TriangleAlert size={16} aria-hidden="true" />
              {invalidCredentials
                ? <span>That ID and password don't match. A judge ID is <strong>PR-</strong> followed by 12 letters and numbers.</span>
                : <span>{apiError?.message ?? 'PitchRank could not sign you in. Please try again.'}</span>}
            </p>
          )}
          <Button type="submit" size="large" disabled={signin.isPending} aria-busy={signin.isPending || undefined}>Sign in</Button>
          {signin.isPending && <p className="pr-signin-help" role="status">Checking your sign-in details…</p>}
          <p className="pr-signin-help">Lost your ID? Ask the organizer at the front desk.</p>
        </form>
      </section>
    </main>
  )
}
