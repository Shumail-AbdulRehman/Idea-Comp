import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { credentialsSchema } from '@pitchrank/contracts/session'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { login, sessionKey } from './session-api'
import './session.css'

export function SignIn({ authenticate = login }: { authenticate?: typeof login }) {
  const [validation, setValidation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<{ identifier: string; password: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signin = useMutation({
    mutationFn: (input: { identifier: string; password: string }) => authenticate(input.identifier, input.password),
    onSuccess: session => {
      queryClient.clear()
      queryClient.setQueryData(sessionKey, session)
      void navigate(session.user.role === 'JUDGE' ? '/judge' : '/organizer', { replace: true })
    },
  })

  const submit = form.handleSubmit(input => {
    const credentials = credentialsSchema.safeParse(input)
    if (!credentials.success) {
      signin.reset()
      setValidation('Enter your organizer email or judge ID, and your password.')
      return
    }
    setValidation('')
    signin.mutate(credentials.data)
  })

  return (
    <main className="pr-signin">
      <section className="pr-signin-event" aria-label="PitchRank">
        <div className="pr-brand"><span className="pr-mark" aria-hidden="true"><i /><i /><i /></span>PitchRank</div>
        <div><h1>RIXON 26</h1><p>Sign in to your judging workspace.</p></div>
      </section>
      <Panel className="pr-signin-panel">
        <h2>Sign in</h2>
        <form onSubmit={submit} className="pr-signin-form">
          <label>Email or judge ID<input {...form.register('identifier')} type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} /></label>
          <div className="pr-signin-password">
            <label htmlFor="pitchrank-password">Password</label>
            <div>
              <input {...form.register('password')} id="pitchrank-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required maxLength={72} />
              <button type="button" className="pr-signin-reveal" aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(value => !value)}>
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>
          {(validation || signin.error) && (
            <p role="alert">{validation || signin.error?.message}</p>
          )}
          <Button type="submit" disabled={signin.isPending}>{signin.isPending ? 'Signing in…' : 'Sign in'}</Button>
        </form>
      </Panel>
    </main>
  )
}
