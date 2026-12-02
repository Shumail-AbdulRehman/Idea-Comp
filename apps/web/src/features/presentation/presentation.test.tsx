// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Presentation } from '@pitchrank/contracts/lifecycle'
import { PresentationPage } from './presentation'

afterEach(cleanup)
const view: Presentation = {
  competitionId: 'event', name: 'RIXON 26', status: 'JUDGING', currentTeamId: 'a',
  judges: [{ id: 'j', name: 'Amira', seat: 1 }],
  teams: [
    { id: 'a', name: 'Alpha', project: 'Agriculture', pitchOrder: 1, ballots: [{ judgeId: 'j', status: 'SUBMITTED' }] },
    { id: 'b', name: 'Beta', project: 'Transit', pitchOrder: 2, ballots: [{ judgeId: 'j', status: 'NOT_STARTED' }] },
  ],
  required: 2, submitted: 1,
}
it('explains why close is unavailable, advances stage without offering ballot changes', () => {
  const send = vi.fn(async () => {})
  render(<PresentationPage view={view} send={send} />)
  expect((screen.getByRole('button', { name: 'Close judging' }) as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByText(/ballots are still needed/)).toBeDefined()
  expect(screen.queryByRole('button', { name: /unlock/i })).toBeNull()
  expect(screen.getByText('Submitted', { exact: true })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Next team' }))
  expect(send).toHaveBeenCalledWith({ type: 'presenter', command: { action: 'next' } })
})
