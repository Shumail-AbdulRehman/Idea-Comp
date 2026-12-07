// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { RunOfShow, type RunOfShowTeam } from './run-of-show'

afterEach(cleanup)

const pitches = [
  { state: 'complete', label: 'Basin', accessibleName: 'Pitch 1 Basin, 8 of 8 ballots in' },
  { state: 'partial', label: 'Kiln', accessibleName: 'Pitch 2 Kiln, 7 of 8 ballots in', fraction: 7 / 8 },
  { state: 'onstage', label: 'Northstar', accessibleName: 'Pitch 3 Northstar, on stage' },
  { state: 'upcoming', label: 'Cedar', accessibleName: 'Pitch 4 Cedar, not pitched' },
  { state: 'inactive', label: 'Relay', accessibleName: 'Pitch 5 Relay, inactive' },
  { state: 'scored', label: 'Sift', accessibleName: 'Pitch 6 Sift, scored 39', score: 39 },
  { state: 'owed', label: 'Halo', accessibleName: 'Pitch 7 Halo, ballot owed' },
] as const

const teams: RunOfShowTeam[] = pitches.map((team, i) => ({
  ...team, pitchOrder: i + 1, href: '/teams/' + team.label.toLowerCase(),
}))

function show(pitches: RunOfShowTeam[]) {
  return render(<MemoryRouter><RunOfShow teams={pitches} summary="One team fully scored" /></MemoryRouter>)
}

it('renders a named link for every pitch and keeps their order', () => {
  show(teams)
  expect(screen.getByRole('heading', { name: 'Run of show' })).toBeInTheDocument()
  expect(screen.getByText('One team fully scored')).toBeInTheDocument()
  const track = within(screen.getByRole('list', { name: 'Teams in pitch order' }))
  const links = track.getAllByRole('link')
  expect(links).toHaveLength(teams.length)
  for (const [index, team] of teams.entries()) {
    expect(links[index]).toHaveAccessibleName(team.accessibleName)
    expect(links[index]).toHaveAttribute('href', team.href)
    expect(links[index]).toHaveTextContent(team.label)
  }
  expect(links[0]).toHaveTextContent('01')
  expect(links[1]?.querySelector('.pr-show-fill')).toHaveStyle({ height: '87.5%' })
  expect(links[2]).toHaveAttribute('aria-current', 'step')
  expect(links[5]).toHaveTextContent('39')
})

it('includes only the states present in the legend', () => {
  show(teams.filter(team => team.state === 'scored' || team.state === 'owed'))
  expect(within(screen.getByRole('list', { name: 'Run of show legend' }))
    .getAllByRole('listitem').map(item => item.textContent)).toEqual(['Scored', 'Owed'])
})
