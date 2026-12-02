// @vitest-environment jsdom
import { MemoryRouter } from 'react-router-dom'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import type { BallotData, BallotWrite } from '@pitchrank/contracts/ballot'
import { rixon26Rubric } from '@pitchrank/contracts/rubric'
import { ApiError } from '../../shared/http/client'
import { EvaluationForm } from './evaluation'

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.removeAttribute('open') } },
  })
})
afterEach(cleanup)

const ballot: BallotData = {
  competitionId: 'event', eventName: 'RIXON 26', eventStatus: 'JUDGING',
  team: { id: 'nova', name: 'Team Nova', project: 'Transport', pitchOrder: 9, description: null, teamLead: null, organization: null, members: [] },
  criteria: rixon26Rubric.map(([name, description], index) => ({ id: String(index), name, description })),
  nextTeamId: 'next',
  ballot: { status: 'NOT_STARTED', scores: [], remarks: '', submittedAt: null },
}

function show(failure?: Error) {
  const submit = vi.fn(async (data: BallotWrite): Promise<BallotData> => {
    if (failure) throw failure
    return { ...ballot, ballot: { ...data, status: 'SUBMITTED', submittedAt: '2026-12-02T10:56:00.000Z' } }
  })
  render(<MemoryRouter><EvaluationForm data={ballot} submit={submit} /></MemoryRouter>)
  return submit
}

function scoreAll() {
  for (const criterion of screen.getAllByRole('radiogroup')) {
    fireEvent.click(within(criterion).getByRole('radio', { name: '5 Excellent' }))
  }
}

it('renders the official ten rows, keeps selections local and blocks incomplete submission', () => {
  const submit = show()
  expect(screen.getAllByRole('radiogroup')).toHaveLength(10)
  const first = screen.getByRole('radiogroup', { name: /Beachhead Market/ })
  fireEvent.click(within(first).getByRole('radio', { name: '5 Excellent' }))
  expect(screen.getByText('1 of 10 criteria scored')).toBeDefined()
  expect((screen.getByRole('button', { name: 'Submit evaluation' }) as HTMLButtonElement).disabled).toBe(true)
  expect(submit).not.toHaveBeenCalled()
  expect(screen.queryByRole('button', { name: /draft/i })).toBeNull()
})

it('confirms final submission and locks the scorecard after the request succeeds', async () => {
  const submit = show()
  scoreAll()
  fireEvent.click(screen.getByRole('button', { name: 'Submit evaluation' }))
  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByText('50 of 50 points')).toBeDefined()
  expect(within(dialog).getByText('Your evaluation is final once submitted.')).toBeDefined()
  expect(submit).not.toHaveBeenCalled()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText('10 of 10 criteria scored')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Submit evaluation' }))
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Submit evaluation' }))
  await screen.findByText('Evaluation submitted for Team Nova.')
  expect(screen.getByRole('link', { name: 'Evaluate next team' })).toBeDefined()
  expect(submit).toHaveBeenCalledExactlyOnceWith({ scores: ballot.criteria.map(criterion => ({ criterionId: criterion.id, points: 5 })), remarks: '' })
  expect(screen.getAllByRole('radio').every(control => (control as HTMLInputElement).disabled)).toBe(true)
})

it('keeps selections available for a retry when submission fails', async () => {
  show(new ApiError(503, 'SERVICE_UNAVAILABLE', 'Judging service is temporarily unavailable.'))
  scoreAll()
  fireEvent.click(screen.getByRole('button', { name: 'Submit evaluation' }))
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Submit evaluation' }))
  expect((await screen.findByRole('alert')).textContent).toBe('Judging service is temporarily unavailable.')
  expect(screen.getByText('10 of 10 criteria scored')).toBeDefined()
  expect((screen.getByRole('button', { name: 'Submit evaluation' }) as HTMLButtonElement).disabled).toBe(false)
})
