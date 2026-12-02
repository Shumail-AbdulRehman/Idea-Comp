// @vitest-environment jsdom
import { MemoryRouter } from 'react-router-dom'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { assert, beforeEach, afterEach, expect, it, vi } from 'vitest'
import type { BallotData, BallotWrite } from '@pitchrank/contracts/ballot'
import { rixon26Rubric } from '@pitchrank/contracts/rubric'
import { ApiError } from '../../shared/http/client'
import { EvaluationForm, type OwedTeam } from './evaluation'
import { readUnsentScores, saveUnsentScores } from './unsent-scores'

const scrollIntoView = vi.fn()

beforeEach(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.removeAttribute('open') } },
  })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
  scrollIntoView.mockClear()
  localStorage.clear()
})
afterEach(cleanup)

const ballot: BallotData = {
  competitionId: 'event', eventName: 'RIXON 26', eventStatus: 'JUDGING',
  team: { id: 'nova', name: 'Team Nova', project: 'Transport', pitchOrder: 9, description: null, teamLead: null, organization: null, members: [] },
  criteria: rixon26Rubric.map(([name, description], index) => ({ id: String(index), name, description })),
  nextTeamId: 'later',
  ballot: { status: 'NOT_STARTED', scores: [], remarks: '', submittedAt: null },
}

const judgeId = 'judge'
const nextTeam = { id: 'next', name: 'Kiln', pitchOrder: 3 }
const storageScope = { competitionId: ballot.competitionId, judgeId, teamId: ballot.team.id }
const ids = ballot.criteria.map(({ id }) => id)
const submittedAt = '2026-12-02T10:56:00.000Z'

function show({ data = ballot, nextOwedTeam, failure }: { data?: BallotData; nextOwedTeam?: OwedTeam; failure?: Error } = {}) {
  const submit = vi.fn(async (payload: BallotWrite): Promise<BallotData> => {
    if (failure) throw failure
    return { ...data, ballot: { ...payload, status: 'SUBMITTED', submittedAt } }
  })
  render(<MemoryRouter><EvaluationForm data={data} judgeId={judgeId} onStage submit={submit} nextOwedTeam={nextOwedTeam} /></MemoryRouter>)
  return submit
}

function criteria() {
  return screen.getAllByRole('radiogroup')
}

function criterionGroup(index: number) {
  const group = criteria()[index]
  assert(group)
  return group
}

function choose(group: HTMLElement, option = '5 Excellent') {
  fireEvent.click(within(group).getByRole('radio', { name: option }))
}

function sendButton(container = screen.getByRole('complementary', { name: 'Ballot summary' })) {
  return within(container).getByRole<HTMLButtonElement>('button', { name: 'Submit ballot' })
}

it('shows the ten rubric rows, the remaining count, and no pitch clock', () => {
  const submit = show()
  expect(criteria()).toHaveLength(10)
  expect(screen.getByText('On stage · Pitch 09')).toBeDefined()
  expect(screen.getByText('10 criteria left to score.')).toBeDefined()
  expect(sendButton().disabled).toBe(true)
  expect(screen.queryByRole('timer')).toBeNull()
  expect(screen.queryByText(/remaining time|time elapsed|time on stage|pitch clock/i)).toBeNull()

  choose(criterionGroup(0))
  expect(screen.getByText('1 of 10 criteria scored')).toBeDefined()
  expect(screen.getByText('9 criteria left to score.')).toBeDefined()
  expect(sendButton().disabled).toBe(true)
  expect(submit).not.toHaveBeenCalled()

  criteria().slice(1, 9).forEach(group => choose(group))
  expect(screen.getByText('1 criterion left to score.')).toBeDefined()
})

it('scores the active criterion by key, then focuses and scrolls to the next unscored row', () => {
  show()
  choose(criterionGroup(1))
  fireEvent.click(screen.getByRole('button', { name: /^Criterion 1,/ }))
  scrollIntoView.mockClear()

  fireEvent.keyDown(document.activeElement!, { key: '4' })
  expect(within(criterionGroup(0)).getByRole<HTMLInputElement>('radio', { name: '4 Good' }).checked).toBe(true)
  expect(screen.getByRole('button', { name: /^Criterion 3,/ }).getAttribute('aria-current')).toBe('step')
  expect(document.activeElement).toBe(screen.getAllByRole('group')[2])
  expect(scrollIntoView).toHaveBeenCalledOnce()
  expect(readUnsentScores(storageScope, ids)?.picks).toEqual({ 0: 4, 1: 5 })
})

it('ignores scoring shortcuts in private remarks and while the confirmation is open', () => {
  show()
  const remarks = screen.getByRole('textbox', { name: /Private remarks/ })
  remarks.focus()
  fireEvent.keyDown(remarks, { key: '4' })
  expect(screen.getByText('0 of 10 criteria scored')).toBeDefined()

  criteria().forEach(group => choose(group))
  fireEvent.click(sendButton())
  const dialog = screen.getByRole('dialog')
  const cancel = within(dialog).getByRole('button', { name: 'Keep scoring' })
  expect(document.activeElement).toBe(cancel)
  fireEvent.keyDown(cancel, { key: '1' })
  fireEvent.keyDown(document.body, { key: '2' })
  expect(within(dialog).getByText('50 / 50')).toBeDefined()
  fireEvent.click(cancel)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText('10 of 10 criteria scored')).toBeDefined()
})

it('restores device picks, confirms every criterion and total, and clears picks after submission', async () => {
  const restored = Object.fromEntries(ids.map((id, index) => [id, index === 0 ? 4 : 5]))
  saveUnsentScores(storageScope, restored)
  const submit = show({ nextOwedTeam: nextTeam })
  expect(within(criterionGroup(0)).getByRole<HTMLInputElement>('radio', { name: '4 Good' }).checked).toBe(true)
  expect(screen.getByText('10 of 10 criteria scored')).toBeDefined()

  fireEvent.click(sendButton())
  const dialog = screen.getByRole('dialog', { name: 'Submit ballot for Team Nova?' })
  expect(within(dialog).getByText('49 / 50')).toBeDefined()
  expect(within(dialog).getByText(/Submitting makes your scores final/)).toBeDefined()
  const review = within(dialog).getAllByRole('listitem')
  expect(review).toHaveLength(10)
  review.forEach((row, index) => {
    const criterion = ballot.criteria[index]
    assert(criterion)
    expect(within(row).getByText(criterion.name)).toBeDefined()
    expect(within(row).getByText(String(restored[criterion.id]))).toBeDefined()
  })
  expect(submit).not.toHaveBeenCalled()

  fireEvent.click(sendButton(dialog))
  expect(await screen.findByRole('status')).toHaveProperty('textContent', 'Ballot submitted')
  expect(screen.getByText(/^Submitted at .+\. This ballot is final\.$/)).toBeDefined()
  expect(submit).toHaveBeenCalledExactlyOnceWith({
    scores: ids.map(id => ({ criterionId: id, points: restored[id] })),
    remarks: '',
  })
  expect(readUnsentScores(storageScope, ids)).toBeNull()
  expect(screen.getAllByRole<HTMLInputElement>('radio').every(control => control.disabled)).toBe(true)
  expect(screen.getByRole('link', { name: 'Next: score Kiln, pitch 03' }).getAttribute('href')).toBe('/judge/evaluate/next')
})

it('opens a previously submitted ballot read-only and routes back to the desk when nothing is owed', () => {
  show({ data: {
    ...ballot,
    ballot: { status: 'SUBMITTED', scores: ids.map(criterionId => ({ criterionId, points: 3 })), remarks: 'Private', submittedAt },
  } })
  expect(screen.getAllByRole<HTMLInputElement>('radio').every(control => control.disabled)).toBe(true)
  expect(screen.getByRole<HTMLTextAreaElement>('textbox').value).toBe('Private')
  expect(screen.getByRole('link', { name: 'Back to desk' }).getAttribute('href')).toBe('/judge')
  expect(screen.queryByRole('status')).toBeNull()
})

it('keeps device picks and remarks available after a failed submission', async () => {
  const submit = show({ failure: new ApiError(503, 'SERVICE_UNAVAILABLE', 'Judging service is temporarily unavailable.') })
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Private' } })
  criteria().forEach(group => choose(group))
  fireEvent.click(sendButton())
  fireEvent.click(sendButton(screen.getByRole('dialog')))
  expect((await screen.findByRole('alert')).textContent).toBe('Judging service is temporarily unavailable.')
  expect(screen.getByText('10 of 10 criteria scored')).toBeDefined()
  expect(sendButton().disabled).toBe(false)
  expect(submit).toHaveBeenNthCalledWith(1, expect.objectContaining({ remarks: 'Private' }))
  expect(Object.keys(readUnsentScores(storageScope, ids)?.picks ?? {})).toHaveLength(10)
})
