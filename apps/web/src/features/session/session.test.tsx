// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { SignIn } from './sign-in'

const session: CurrentSession = {
  user: { id: 'af671bee-a624-44e9-8001-000000000001', displayName: 'Amira', role: 'JUDGE' },
  csrfToken: 'test-session-token-for-a-browser-fixture', expiresAt: '2026-12-02T23:59:59.000Z',
}

function show() {
  const authenticate = vi.fn(async () => session)
  const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(<QueryClientProvider client={queries}>
    <MemoryRouter initialEntries={['/sign-in']}>
      <Routes><Route path="/sign-in" element={<SignIn authenticate={authenticate} />} /><Route path="/judge" element={<h1>Judging desk</h1>} /></Routes>
    </MemoryRouter>
  </QueryClientProvider>)
  return authenticate
}

afterEach(cleanup)

describe('Sign in', () => {
  it('shows an credential form without shortcut sign-in', () => {
    show()
    expect(screen.getByLabelText('Password').getAttribute('type')).toBe('password')
    expect(screen.getByLabelText('Email or judge ID')).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password').getAttribute('type')).toBe('text')
    expect(screen.queryByRole('button', { name: 'Judge 1' })).toBeNull()
  })

  it('normalizes a judge ID and opens the judging desk after sign-in', async () => {
    const authenticate = show()
    fireEvent.change(screen.getByLabelText('Email or judge ID'), { target: { value: 'pr-abcdef012345' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Judging desk' })).toBeDefined()
    expect(authenticate).toHaveBeenCalledWith('PR-ABCDEF012345', 'test-password')
  })
})
