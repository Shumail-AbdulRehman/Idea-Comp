// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts'
import { afterEach, describe, expect, it } from 'vitest'
import { JudgeDashboard } from './dashboard'
import { fixtureDashboard } from './dashboard.fixture'

afterEach(cleanup)

function showDashboard(data: DashboardData) {
  render(<MemoryRouter><JudgeDashboard data={data} basePath="/judge" /></MemoryRouter>)
}

describe('Judge Dashboard', () => {
  it('shows the current pitch, correct progress totals and the next three pitches in order', () => {
    showDashboard(fixtureDashboard)
    expect(screen.getByRole('heading', { name: 'Team Nova' })).toBeDefined()
    expect(screen.getByRole('link', { name: 'Evaluate team' }).getAttribute('href')).toBe('/judge/evaluate/nova')
    expect(screen.getByText('33% submitted')).toBeDefined()
    const legend = within(screen.getByRole('list', { name: 'Evaluation status breakdown' }))
    expect(legend.getAllByRole('listitem').map(item => item.textContent)).toEqual(['8 Submitted', '16 Not started'])
    const next = within(screen.getByRole('region', { name: 'Up next' }))
    expect(next.getAllByRole('listitem').map(item => item.querySelector('strong')?.textContent))
      .toEqual(['Team Quantum', 'Team Innovators', 'Team Atlas'])
  })

  it.each([
    ['NOT_STARTED', 'Evaluate team'],
    ['SUBMITTED', 'View evaluation'],
  ] as const)('shows the right action for %s', (ballotStatus, action) => {
    if (!fixtureDashboard.presenter) throw new Error('Missing fixture presenter')
    showDashboard({ ...fixtureDashboard, presenter: { ...fixtureDashboard.presenter, ballotStatus } })
    expect(screen.getByRole('link', { name: action })).toBeDefined()
  })

  it('explains empty presenter and submissions states and provides a route to the roster', () => {
    showDashboard({ ...fixtureDashboard, presenter: null, upcoming: [], recent: [] })
    expect(screen.getByRole('heading', { name: 'No team on stage' })).toBeDefined()
    expect(screen.getByRole('link', { name: 'Browse teams' }).getAttribute('href')).toBe('/judge/teams')
    expect(screen.getByText('Your submitted evaluations will appear here.')).toBeDefined()
  })
})
