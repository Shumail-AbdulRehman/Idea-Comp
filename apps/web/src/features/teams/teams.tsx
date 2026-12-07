import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { ApiError, request } from '../../shared/http/client'
import { ballotSchema } from '@pitchrank/contracts/ballot'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { Segmented } from '../../shared/ui/segmented'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { ReadingState, judgeTeamsQuery } from '../session/judge-frame'
import { PageHead } from '../../shared/ui/page-head'
import { PageState } from '../../shared/ui/page-state'

type Team = JudgeTeams['teamSummaries'][number]
type Presenter = Pick<NonNullable<DashboardData['presenter']>, 'id' | 'pitchOrder'> | null
type Filter = 'all' | 'scored' | 'to-score'

type Score = Pick<DashboardData['recent'][number], 'score' | 'maxScore'>

function ScoreValue({ score, maxScore }: Score) {
  return <span className="pr-teams-score"><strong>{score}</strong> / {maxScore}</span>
}

function SubmittedScore({ userId, eventId, teamId }: { userId: string; eventId: string; teamId: string }) {
  const target = useRef<HTMLSpanElement>(null)
  const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (visible || !target.current) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setVisible(true)
    })
    observer.observe(target.current)
    return () => observer.disconnect()
  }, [visible])
  const ballot = useQuery({
    queryKey: ['ballot', userId, teamId],
    queryFn: ({ signal }) => request('/ballots/' + encodeURIComponent(teamId), ballotSchema, { signal }),
    enabled: visible, staleTime: Infinity, retry: false,
  }).data
  const score = ballot?.competitionId === eventId && ballot.ballot.status === 'SUBMITTED'
    ? { score: ballot.ballot.scores.reduce((sum, item) => sum + item.points, 0),
      maxScore: ballot.criteria.reduce((sum, criterion) => sum + criterion.maxPoints, 0) }
    : undefined
  return <span ref={target}>{score ? <ScoreValue {...score} /> : 'Scored'}</span>
}

function TeamRow({ team, presenter, ballotScore }: { team: Team; presenter: Presenter; ballotScore?: ReactNode }) {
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
        <Link aria-label={team.name} to={teamPath}>
          <span>{team.name}</span>{team.project !== team.name && <small>{team.project}</small>}
        </Link>
      </div>
      <div className="pr-teams-status">
        {onStage && <Badge tone="live" dot>On stage</Badge>}
        {scored ? ballotScore ?? <span>Scored</span> : owed ? <Badge tone="warn">Owed</Badge>
          : !onStage && <span>Not pitched yet</span>}
      </div>
      <Button asChild size="large" className="pr-teams-action" variant={action === 'Score' ? onStage ? 'live' : 'primary' : 'quiet'}>
        <Link to={action === 'Brief' ? teamPath : ballotPath} aria-label={action + ' ' + team.name}>{action}</Link>
      </Button>
    </li>
  )
}

export function TeamDirectory({ data, presenter, userId, recent = [] }: {
  data: JudgeTeams
  presenter: Presenter
  userId?: string
  recent?: DashboardData['recent']
}) {
  const search = useRef<HTMLInputElement>(null)
  const [input, setInput] = useState('')
  const [params, setParams] = useSearchParams()
  const filterParam = params.get('filter')
  const filter = filterParam === 'scored' || filterParam === 'to-score' ? filterParam : 'all'
  const allTeams = data.teamSummaries.toSorted((a, b) => a.pitchOrder - b.pitchOrder)
  const scoredTeams = allTeams.filter(team => team.ballotStatus === 'SUBMITTED')
  const teamsToScore = allTeams.filter(team => team.ballotStatus === 'NOT_STARTED')
  const filters: Record<Filter, Team[]> = { all: allTeams, scored: scoredTeams, 'to-score': teamsToScore }
  const scores = new Map(recent.map(ballot => [ballot.team.id, ballot]))
  const query = input.trim().toLowerCase()
  const pitch = /^\d+$/.test(query) ? Number(query) : null
  const results = filters[filter].filter(team => team.name.toLowerCase().includes(query) || team.project.toLowerCase().includes(query) || team.pitchOrder === pitch)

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
      <PageHead title="Teams" help={`${allTeams.length} ${allTeams.length === 1 ? 'team' : 'teams'} in pitch order. Scored ballots are final.`} />
      <div className="pr-teams-toolbar">
        <Segmented
          label="Show teams"
          value={filter}
          onChange={changeFilter}
          options={[
            { value: 'to-score', label: 'To score ' + teamsToScore.length },
            { value: 'scored', label: 'Scored ' + scoredTeams.length },
            { value: 'all', label: 'All ' + allTeams.length },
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
          {results.map(team => {
            const score = scores.get(team.id)
            const ballotScore = team.ballotStatus === 'SUBMITTED' && (score ? <ScoreValue {...score} />
              : userId ? <SubmittedScore userId={userId} eventId={data.competitionId} teamId={team.id} /> : undefined)
            return <TeamRow key={team.id} team={team} presenter={presenter} ballotScore={ballotScore} />
          })}
        </ol>
      ) : (
        <Panel className="pr-teams-empty" heading="No teams match" aria-live="polite">
          {query ? <Button type="button" variant="secondary" size="large" onClick={clearSearch}>Clear search</Button>
            : filter !== 'all' && <Button type="button" variant="secondary" size="large" onClick={() => changeFilter('all')}>Show all teams</Button>}
        </Panel>
      )}
    </div>
  )
}

export function TeamsResource({ userId }: { userId: string }) {
  const results = useQuery(judgeTeamsQuery(userId))
  const { data: dashboard } = useQuery(dashboardQuery(userId))
  if (results.error instanceof ApiError && [401, 403].includes(results.error.status)) {
    return <ReadingState title="Competition unavailable" error={results.error} />
  }
  return <PageState query={results} page="jteams" label="Loading teams" errorTitle="Teams unavailable">
    {data => {
      const current = dashboard?.event.id === data.competitionId ? dashboard : undefined
      return <TeamDirectory data={data} userId={userId} recent={current?.recent}
        presenter={current?.event.status === 'JUDGING' ? current.presenter : null} />
    }}
  </PageState>
}
