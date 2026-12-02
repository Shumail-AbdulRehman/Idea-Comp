// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { TeamDirectory } from './teams'

afterEach(cleanup)
const data: JudgeTeams = {
  competitionId: 'event', panelSize: 3,
  teamSummaries: [
    { id: 'one', name: 'Team Alpha', project: 'Farm planning', pitchOrder: 1, ballotStatus: 'SUBMITTED', panelSubmitted: 3 },
    { id: 'two', name: 'Team Nova', project: 'Transit schedules', pitchOrder: 2, ballotStatus: 'NOT_STARTED', panelSubmitted: 2 },
    { id: 'three', name: 'Team Beam', project: 'Lighting', pitchOrder: 3, ballotStatus: 'NOT_STARTED', panelSubmitted: 0 },
  ],
}
function show(mine = false) { render(<MemoryRouter><TeamDirectory data={data} mine={mine} /></MemoryRouter>) }

it('looks up a project and links to its current evaluation action', () => {
  show()
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'transit' } })
  expect(screen.getByRole('link', { name: 'Evaluate Team Nova' }).getAttribute('href')).toBe('/judge/evaluate/two')
  expect(screen.getByRole('link', { name: 'Team Nova' }).getAttribute('href')).toBe('/judge/teams/two')
  expect(screen.queryByText('Team Alpha')).toBeNull()
})

it('lists only submitted teams in My evaluations', () => {
  show(true)
  expect(screen.getByRole('link', { name: 'View Team Alpha' })).toBeDefined()
  expect(screen.queryByText('Team Nova')).toBeNull()
  expect(screen.queryByText('Team Beam')).toBeNull()
})
