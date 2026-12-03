import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Check, Search } from 'lucide-react'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import { judgeTeamsSchema, type JudgeTeams } from '@pitchrank/contracts/teams'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { Segmented } from '../../shared/ui/segmented'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { ReadingState } from '../session/judge-frame'
import { LoadingPage } from '../../shared/ui/loading'

type Team = JudgeTeams['teamSummaries'][number]
type Presenter = Pick<NonNullable<DashboardData['presenter']>, 'id' | 'pitchOrder'> | null
type Filter = 'all' | 'scored' | 'to-score'

function TeamRow({ team, presenter }: { team: Team; presenter: Presenter }) {
  const teamPath = '/judge/teams/' + encodeURIComponent(team.id)
  const ballotPath = '/judge/evaluate/' + encodeURIComponent(team.id)
  const scored = team.ballotStatus === 'SUBMITTED'
  const onStage = team.id === presenter?.id
  const owed = presenter !== null && team.pitchOrder < presenter.pitchOrder && !scored
  const action = scored ? 'View ballot' : onStage || owed ? 'Score' : 'Brief'

  return (
    <li className="pr-teams-row" data-on-stage={onStage || undefined}>
      <span className="pr-teams-pitch" aria-label={'Pitch ' + team.pitchOrder}>
        {String(team.pitchOrder).padStart(2, '0')}
      </span>
      <div className="pr-teams-identity">
        <Link to={teamPath}>{team.name}</Link>
        {team.project !== team.name && <small>{team.project}</small>}
      </div>
      <div className="pr-teams-status">
        {onStage ? <Badge tone="live" dot>On stage</Badge>
          : scored ? <Badge tone="ok"><Check size={14} aria-hidden="true" /> Scored</Badge>
            : owed ? <Badge tone="warn">Owed</Badge>
              : <Badge>Not pitched yet</Badge>}
      </div>
      <Button asChild className="pr-teams-action" variant={action === 'Score' ? 'primary' : 'secondary'}>
        <Link to={action === 'Brief' ? teamPath : ballotPath} aria-label={action + ' ' + team.name}>{action}</Link>
      </Button>
    </li>
  )
}

export function TeamDirectory({ data, presenter }: { data: JudgeTeams; presenter: Presenter }) {
  const search = useRef<HTMLInputElement>(null)
  const [input, setInput] = useState('')
  const [params, setParams] = useSearchParams()
  const filterParam = params.get('filter')
  const filter = filterParam === 'scored' || filterParam === 'to-score' ? filterParam : 'all'
  const allTeams = data.teamSummaries.toSorted((a, b) => a.pitchOrder - b.pitchOrder)
  const scoredTeams = allTeams.filter(team => team.ballotStatus === 'SUBMITTED')
  const teamsToScore = allTeams.filter(team => team.ballotStatus === 'NOT_STARTED')
  const filters: Record<Filter, Team[]> = { all: allTeams, scored: scoredTeams, 'to-score': teamsToScore }
  const query = input.trim().toLowerCase()
  const pitch = /^\d+$/.test(query) ? Number(query) : null
  const results = filters[filter].filter(team => team.name.toLowerCase().includes(query) || team.pitchOrder === pitch)

  function changeFilter(value: Filter) {
    if (value === filter) return
    const next = new URLSearchParams(params)
    next.set('filter', value)
    setParams(next, { preventScrollReset: true })
  }

  function clearSearch() {
    setInput('')
    search.current?.focus()
  }

  return (
    <div className="pr-teams">
      <header className="pr-teams-heading">
        <h1>Teams</h1>
        <p>Browse teams in pitch order and check your ballot status.</p>
      </header>
      <div className="pr-teams-toolbar">
        <Segmented
          label="Show teams"
          value={filter}
          onChange={changeFilter}
          options={[
            { value: 'all', label: 'All ' + allTeams.length },
            { value: 'scored', label: 'Scored ' + scoredTeams.length },
            { value: 'to-score', label: 'To score ' + teamsToScore.length },
          ]}
        />
        <label className="pr-teams-search">
          <Search size={16} aria-hidden="true" />
          <input
            ref={search}
            type="search"
            aria-label="Search teams"
            placeholder="Search team or pitch number"
            value={input}
            onChange={event => setInput(event.target.value)}
          />
        </label>
      </div>
      {results.length > 0 ? (
        <ol role="list" className="pr-teams-roster" aria-label="Teams in pitch order">
          {results.map(team => <TeamRow key={team.id} team={team} presenter={presenter} />)}
        </ol>
      ) : (
        <Panel className="pr-teams-empty" heading="No teams match" aria-live="polite">
          {query ? <Button type="button" variant="secondary" onClick={clearSearch}>Clear search</Button>
            : filter !== 'all' && <Button type="button" variant="secondary" onClick={() => changeFilter('all')}>Show all teams</Button>}
        </Panel>
      )}
    </div>
  )
}

export function TeamsResource({ userId }: { userId: string }) {
  const key = ['judge-teams', userId]
  const results = useQuery({ queryKey: key, queryFn: ({ signal }) => request('/judge/teams', judgeTeamsSchema, { signal }), retry: false, ...eventRefresh })
  const { data: dashboard } = useQuery(dashboardQuery(userId))
  if (results.isPending) return <LoadingPage layout="list" label="Loading teams" />
  if (!results.data || results.error instanceof ApiError && [401, 403].includes(results.error.status)) return <ReadingState title="Teams unavailable" error={results.error} retry={() => void results.refetch()} />

  const presenter = dashboard?.event.id === results.data.competitionId && dashboard.event.status === 'JUDGING'
    ? dashboard.presenter : null
  return <TeamDirectory data={results.data} presenter={presenter} />
}
