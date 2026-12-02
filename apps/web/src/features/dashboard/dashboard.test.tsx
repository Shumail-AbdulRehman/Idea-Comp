// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import { afterEach, describe, expect, it } from 'vitest'
import { JudgeDashboard } from './dashboard'
import { fixtureDashboard, fixtureTeams } from './dashboard.fixture'

afterEach(cleanup)

function showDashboard(data = fixtureDashboard) {
  render(<MemoryRouter><JudgeDashboard data={data} teams={fixtureTeams.teamSummaries.toReversed()} basePath="/judge" /></MemoryRouter>)
}

const teamPath = (pitch: number) => 'af671bee-a624-44e9-8002-' + String(pitch).padStart(12, '0')

describe('Judge Dashboard', () => {
  it('shows who is on stage, the correct actions, and the next three pitches without a timer', () => {
    showDashboard()
    const stage = within(screen.getByRole('region', { name: 'CivicDesk' }))
    expect(stage.getByRole('heading', { level: 1, name: 'CivicDesk' })).toBeDefined()
    expect(stage.getByText('On stage · Pitch 04 of 7')).toBeDefined()
    expect(stage.getByText('Complaint routing for municipal offices')).toBeDefined()
    expect(stage.getByRole('link', { name: 'Score this pitch' }).getAttribute('href')).toBe('/judge/evaluate/' + teamPath(4))
    expect(stage.getByRole('link', { name: 'Team brief' }).getAttribute('href')).toBe('/judge/teams/' + teamPath(4))
    expect(stage.queryByRole('timer')).toBeNull()
    expect(stage.queryByText(/timer|clock|\d+:\d{2}/i)).toBeNull()

    const next = within(screen.getByRole('region', { name: 'Up next' }))
    expect(next.getAllByRole('listitem').map(item => item.querySelector('strong')?.textContent))
      .toEqual(['Haulr', 'Pocketbook', 'Campusly'])
    expect(next.getByRole('link', { name: 'All teams' }).getAttribute('href')).toBe('/judge/teams')
  })

  it('links every team from its ordered slice and calls out the owed ballot', () => {
    showDashboard()
    const show = within(screen.getByRole('region', { name: 'Run of show' }))
    expect(show.getByText('2 of 7 scored by you')).toBeDefined()
    expect(show.getAllByRole('link').map(link => link.getAttribute('aria-label'))).toEqual([
      'Pitch 1, Ortus, scored',
      'Pitch 2, Kiln, missed, still open',
      'Pitch 3, Medrel, scored',
      'Pitch 4, CivicDesk, on stage',
      'Pitch 5, Haulr, upcoming',
      'Pitch 6, Pocketbook, upcoming',
      'Pitch 7, Campusly, upcoming',
    ])
    expect(show.getByRole('link', { current: 'step' }).getAttribute('href')).toBe('/judge/evaluate/' + teamPath(4))
    const owedSlice = show.getByRole('link', { name: 'Pitch 2, Kiln, missed, still open' })
    expect(owedSlice.closest('li')?.dataset.state).toBe('owed')
    expect(owedSlice.getAttribute('href')).toBe('/judge/evaluate/' + teamPath(2))
    expect(show.getByRole('link', { name: 'Pitch 5, Haulr, upcoming' }).getAttribute('href')).toBe('/judge/teams/' + teamPath(5))

    const owed = screen.getByRole('region', { name: 'You still owe 1 ballot' })
    expect(owed.classList.contains('pr-desk-owed')).toBe(true)
    expect(within(owed).getByRole('link', { name: 'Score now: Kiln' }).getAttribute('href')).toBe('/judge/evaluate/' + teamPath(2))
  })

  it('offers the submitted ballot when the judge has already scored the presenter', () => {
    const presenter = fixtureDashboard.presenter as NonNullable<DashboardData['presenter']>
    showDashboard({ ...fixtureDashboard, presenter: { ...presenter, ballotStatus: 'SUBMITTED' } })
    expect(screen.getByRole('link', { name: 'View your ballot' }).getAttribute('href')).toBe('/judge/evaluate/' + teamPath(4))
    expect(screen.queryByRole('link', { name: 'Score this pitch' })).toBeNull()
  })

  it('shows the stage-clear state and the next pitch when nobody is presenting', () => {
    showDashboard({ ...fixtureDashboard, presenter: null })
    const stage = within(screen.getByRole('region', { name: 'Stage is clear' }))
    expect(stage.getByText(/Pitch 05, Haulr, is next in the run of show/)).toBeDefined()
    expect(stage.getByRole('link', { name: 'Browse teams' }).getAttribute('href')).toBe('/judge/teams')
    expect(screen.queryByRole('region', { name: /you still owe/i })).toBeNull()
    expect(screen.queryByRole('link', { current: 'step' })).toBeNull()
  })

  it('shows the team, locally formatted sent time, and maximum for each recent ballot', () => {
    showDashboard()
    const recent = within(screen.getByRole('region', { name: 'Your recent ballots' }))
    const [first] = fixtureDashboard.recent
    if (!first) throw new Error('Expected a recent ballot in the dashboard fixture')
    const row = within(recent.getByRole('row', { name: /Medrel/ }))
    const formatted = new Date(first.submittedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    expect(row.getByText(formatted).getAttribute('datetime')).toBe(first.submittedAt)
    expect(row.getByText('42')).toBeDefined()
    expect(row.getByText('/ 50')).toBeDefined()
    expect(row.getByRole('link', { name: 'Medrel' }).getAttribute('href')).toBe('/judge/evaluate/' + teamPath(3))
    expect(recent.getByRole('link', { name: 'All ballots' }).getAttribute('href')).toBe('/judge/evaluations')
  })

  it('sets expectations when neither upcoming pitches nor recent ballots are available', () => {
    showDashboard({ ...fixtureDashboard, presenter: null, upcoming: [], recent: [] })
    expect(screen.getByText('No upcoming pitches.')).toBeDefined()
    expect(screen.getByText('Your submitted ballots will appear here.')).toBeDefined()
  })
})
