// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { routes } from './route'
import { TeamDirectory } from './teams'

afterEach(cleanup)

const data: JudgeTeams = {
  competitionId: 'event', panelSize: 3,
  teamSummaries: [
    { id: 'two', name: 'Team Nova', project: 'Transit schedules', pitchOrder: 2, ballotStatus: 'NOT_STARTED', panelSubmitted: 2 },
    { id: 'one', name: 'Team Alpha', project: 'Farm planning', pitchOrder: 1, ballotStatus: 'SUBMITTED', panelSubmitted: 3 },
    { id: 'four', name: 'Team Lake', project: 'Water sensors', pitchOrder: 4, ballotStatus: 'NOT_STARTED', panelSubmitted: 0 },
    { id: 'three', name: 'Team Beam', project: 'Lighting', pitchOrder: 3, ballotStatus: 'NOT_STARTED', panelSubmitted: 0 },
  ],
}

function show(path = '/judge/teams') {
  const router = createMemoryRouter([
    ...routes.filter(route => route.path === '/judge/evaluations'),
    { path: '/judge/teams', element: <TeamDirectory data={data} presenter={{ id: 'three', pitchOrder: 3 }} /> },
  ], { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

function rows() {
  return screen.getAllByRole('listitem').map(row => row.querySelector('.pr-teams-identity a > span')?.textContent)
}

it('shows all four ballot and pitch states in pitch order with working destinations', () => {
  show()
  expect(rows()).toEqual(['Team Alpha', 'Team Nova', 'Team Beam', 'Team Lake'])
  expect(screen.getByText('Scored')).toBeDefined()
  expect(screen.getByText('Owed').classList.contains('pr-badge-warn')).toBe(true)
  expect(screen.getByText('On stage').classList.contains('pr-badge-live')).toBe(true)
  expect(screen.getByText('Not pitched yet')).toBeDefined()
  expect(screen.getByRole('link', { name: 'View ballot Team Alpha' }).getAttribute('href')).toBe('/judge/evaluate/one')
  expect(screen.getByRole('link', { name: 'Score Team Nova' }).getAttribute('href')).toBe('/judge/evaluate/two')
  expect(screen.getByRole('link', { name: 'Score Team Beam' }).classList.contains('pr-button-live')).toBe(true)
  expect(screen.getByRole('link', { name: 'Score Team Beam' }).getAttribute('href')).toBe('/judge/evaluate/three')
  expect(screen.getByRole('link', { name: 'Brief Team Lake' }).getAttribute('href')).toBe('/judge/teams/four')
  expect(screen.getByRole('link', { name: 'Team Nova' }).getAttribute('href')).toBe('/judge/teams/two')
})

it('reads a deep-linked filter and updates the URL when changing segments', () => {
  const router = show('/judge/teams?filter=scored&from=desk')
  expect(screen.getByRole('button', { name: 'Scored 1', pressed: true })).toBeDefined()
  expect(rows()).toEqual(['Team Alpha'])

  fireEvent.click(screen.getByRole('button', { name: 'To score 3' }))
  expect(router.state.location.search).toBe('?filter=to-score&from=desk')
  expect(rows()).toEqual(['Team Nova', 'Team Beam', 'Team Lake'])

  fireEvent.click(screen.getByRole('button', { name: 'All 4' }))
  expect(router.state.location.search).toBe('?filter=all&from=desk')
  expect(rows()).toHaveLength(4)

  fireEvent.click(screen.getByRole('button', { name: 'Scored 1' }))
  expect(router.state.location.search).toBe('?filter=scored&from=desk')
  expect(rows()).toEqual(['Team Alpha'])
})

it('searches by team name or pitch number and restores the current filter after clearing', () => {
  const router = show('/judge/teams?filter=to-score')
  const search = screen.getByRole('searchbox', { name: 'Search teams' })
  fireEvent.change(search, { target: { value: '  nOvA ' } })
  expect(rows()).toEqual(['Team Nova'])

  fireEvent.change(search, { target: { value: '03' } })
  expect(rows()).toEqual(['Team Beam'])

  fireEvent.change(search, { target: { value: 'Team Alpha' } })
  expect(screen.getByRole('heading', { name: 'No teams match' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
  expect(rows()).toEqual(['Team Nova', 'Team Beam', 'Team Lake'])
  expect(document.activeElement).toBe(search)
  expect(router.state.location.search).toBe('?filter=to-score')
})

it('replaces the legacy evaluations route with the Scored filter', async () => {
  const router = show('/judge/evaluations')
  expect(await screen.findByRole('button', { name: 'Scored 1', pressed: true })).toBeDefined()
  expect(router.state.location.pathname + router.state.location.search).toBe('/judge/teams?filter=scored')
  expect(router.state.historyAction).toBe('REPLACE')
  expect(rows()).toEqual(['Team Alpha'])
})
