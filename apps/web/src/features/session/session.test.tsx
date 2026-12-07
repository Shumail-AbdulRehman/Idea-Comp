// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError } from '../../shared/http/client'
import type { login } from './session-api'
import { SignIn } from './sign-in'

const session: CurrentSession = {
  user: { id: 'af671bee-a624-44e9-8001-000000000001', displayName: 'Amira', role: 'JUDGE' },
  csrfToken: 'test-session-token-for-a-browser-fixture', expiresAt: '2026-12-02T23:59:59.000Z',
}

function show(authenticate = vi.fn<typeof login>(async () => session)) {
  const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={queries}>
    <MemoryRouter initialEntries={['/sign-in']}>
      <Routes>
        <Route path="/sign-in" element={<SignIn authenticate={authenticate} />} />
        <Route path="/judge" element={<h1>Judging desk</h1>} />
        <Route path="/organizer" element={<h1>Control room</h1>} />
      </Routes>
    </MemoryRouter>
  </QueryClientProvider>)
  return authenticate
}

function submit(identifier: string) {
  fireEvent.change(screen.getByLabelText('Judge ID or email'), { target: { value: identifier } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
}

afterEach(cleanup)

describe('Sign in', () => {
  it('shows a credential form and toggles password visibility', () => {
    show()
    const password = screen.getByLabelText('Password')
    expect(password.getAttribute('type')).toBe('password')
    expect(screen.getByRole('heading', { name: 'Every pitch, scored fairly.' })).toBeDefined()
    expect(screen.getAllByRole('textbox', { name: 'Judge ID or email' })).toHaveLength(1)
    expect(screen.getByText('Lost your password? Ask the organizer to reset it.')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password.getAttribute('type')).toBe('text')
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password.getAttribute('type')).toBe('password')
    expect(screen.queryByRole('button', { name: 'Judge 1' })).toBeNull()
  })

  it('normalizes a judge ID and opens the judging desk after sign-in', async () => {
    const authenticate = show()
    submit('pr-abcdef012345')
    expect(await screen.findByRole('heading', { name: 'Judging desk' })).toBeDefined()
    expect(authenticate).toHaveBeenCalledWith('PR-ABCDEF012345', 'test-password')
  })

  it('opens the control room after organizer sign-in', async () => {
    const authenticate = show(vi.fn<typeof login>().mockResolvedValue({
      ...session,
      user: { ...session.user, role: 'ORGANIZER' },
    }))
    submit('organizer@example.test')
    expect(await screen.findByRole('heading', { name: 'Control room' })).toBeDefined()
    expect(authenticate).toHaveBeenCalledWith('organizer@example.test', 'test-password')
  })

  it('explains the judge ID format after a rejected login and keeps focus in the form', async () => {
    show(vi.fn<typeof login>().mockRejectedValue(new ApiError(401, 'INVALID_CREDENTIALS', 'Sign-in details are incorrect.')))
    submit('PR-ABCDEF012345')
    const alert = await screen.findByRole('alert')
    const identifier = screen.getByLabelText('Judge ID or email')
    expect(alert.textContent).toBe("That ID and password don't match. A judge ID is PR- followed by 12 letters and numbers.")
    expect(identifier.getAttribute('aria-invalid')).toBe('true')
    expect(identifier.getAttribute('aria-describedby')).toBe(alert.id)
    expect(document.activeElement).toBe(identifier)
  })

  it('explains the judge ID format if a malformed ID is entered', async () => {
    const authenticate = show()
    submit('PR-ABCDEF01234')
    expect((await screen.findByRole('alert')).textContent).toContain('PR- followed by 12 letters and numbers.')
    expect(authenticate).not.toHaveBeenCalled()
  })

  it('keeps the Sign in label and disables submission while the request is pending', async () => {
    show(vi.fn<typeof login>(() => new Promise(() => {})))
    submit('PR-ABCDEF012345')
    await screen.findByRole('status')
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Sign in' }).disabled).toBe(true)
  })
})
