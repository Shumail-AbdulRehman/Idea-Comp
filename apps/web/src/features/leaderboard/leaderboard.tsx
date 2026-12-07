import { useId, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { Standings } from '@pitchrank/contracts/standings'
import { Button } from '../../shared/ui/button'
import { Segmented } from '../../shared/ui/segmented'
import { nameInitials } from '../../shared/ui/utils'
import './leaderboard.css'

type Standing = Standings['teams'][number]
type Presenter = DashboardData['presenter']
type Filter = 'all' | 'ranked' | 'awaiting'

const pitchLabel = (pitch: number) => String(pitch).padStart(2, '0')

function keepOrder(rows: Standing[], previous: Standing[]) {
  const currentById = new Map(rows.map(team => [team.id, team]))
  const retained = previous.flatMap(team => currentById.get(team.id) ?? [])
  const retainedIds = new Set(retained.map(team => team.id))
  let index = 0
  // New rows use their server position. Existing rows keep their relative order.
  return rows.map(team => retainedIds.has(team.id) ? retained[index++]! : team)
}

function groupStandings(standings: Standings, previous?: ReturnType<typeof initialGroups>) {
  const groups = initialGroups(standings)
  if (previous?.competitionId !== groups.competitionId) return groups
  return {
    ...groups,
    ranked: keepOrder(groups.ranked, previous.ranked),
    awaiting: keepOrder(groups.awaiting, previous.awaiting),
  }
}

function initialGroups({ competitionId, teams }: Standings) {
  return {
    competitionId,
    teams,
    ranked: teams.filter(team => team.rank !== null),
    awaiting: teams.filter(team => team.rank === null),
  }
}

function RankedRow({ team, panel, maximum, tied }: {
  team: Standing; panel: Standings['panel']; maximum: number; tied: boolean
}) {
  const rank = team.rank!
  const total = team.total!
  const scores = panel.flatMap(judge => {
    const score = team.scores.find(ballot => ballot.judgeId === judge.id)?.score
    if (score?.state !== 'VISIBLE') return []
    return <span key={judge.id} title={judge.name}>
      {judge.viewer ? 'You' : <><span className="sr-only">{judge.name}</span><span aria-hidden="true">{nameInitials(judge.name)}</span></>} <b>{score.points}</b>
    </span>
  })
  return <li className="pr-board-row" data-top-rank={rank <= 3 || undefined} data-large-panel={panel.length > 7 || undefined}>
    <span className="pr-board-rank"><span className="sr-only">Rank </span>{rank}{tied && <small>tied</small>}</span>
    <div className="pr-board-team"><b>{team.name}</b><small title={team.project}>Pitch {pitchLabel(team.pitchOrder)} · {team.project}</small></div>
    <div className="pr-board-bar" aria-hidden="true"><span style={{ width: `${maximum ? total / maximum * 100 : 0}%` }} /></div>
    <div className="pr-board-judge-points">{scores}</div>
    <div className="pr-board-total"><b>{total}</b><small>/ {maximum}</small></div>
    {!!scores.length && <details className="pr-board-score-details">
      <summary aria-label={`Judge scores for ${team.name}`} title="Judge scores"><ChevronDown aria-hidden="true" size={16} /></summary>
      <div className="pr-board-score-values">{scores}</div>
    </details>}
  </li>
}

function AwaitingCard({ team, panel, presenter }: {
  team: Standing; panel: Standings['panel']; presenter: Presenter
}) {
  const viewer = panel.find(judge => judge.viewer)
  const judgeStatuses = new Map(team.scores.map(({ judgeId, score }) => [judgeId, score.state]))
  const viewerSubmitted = viewer && judgeStatuses.get(viewer.id) === 'VISIBLE'
  const onStage = presenter?.id === team.id
  const hasPitched = team.submitted > 0 || (presenter !== null && team.pitchOrder < presenter.pitchOrder)
  const panelSize = panel.length
  const compactCount = panelSize > 7
  const ballotCount = `${team.submitted} of ${panelSize} in`
  return <li className="pr-board-awaiting-card" data-wide-panel={panelSize > 4 || undefined}>
    <span className="pr-board-pitch"><span className="sr-only">Pitch </span>{pitchLabel(team.pitchOrder)}</span>
    <b>{team.name}</b>
    {compactCount ? <span className="pr-board-reason">{ballotCount}</span>
      : <span className="pr-board-ballot-dots" role="img" aria-label={`${team.submitted} of ${panelSize} ballots in`}>
        {panel.map(judge => {
          const state = judgeStatuses.get(judge.id)
          return <span key={judge.id} data-submitted={state === 'VISIBLE' || state === 'HIDDEN' || undefined} />
        })}
      </span>}
    {(!compactCount || !viewerSubmitted) && <span className="pr-board-reason pr-board-awaiting-reason">{viewerSubmitted ? ballotCount
      : onStage ? 'On stage now'
        : hasPitched ? <Link to={`/judge/evaluate/${team.id}`}>Your ballot is missing</Link>
          : 'Not pitched yet'}</span>}
  </li>
}

export function Leaderboard({ standings, presenter = null }: { standings: Standings; presenter?: Presenter }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [order, setOrder] = useState(() => groupStandings(standings))
  if (order.teams !== standings.teams || order.competitionId !== standings.competitionId) {
    setOrder(groupStandings(standings, order))
  }
  const rankedTitle = useId()
  const awaitingTitle = useId()
  const { teams, expectedBallots, submittedBallots, maximum, panel } = standings
  const rankCounts = new Map<number, number>()
  for (const { rank } of order.ranked) if (rank !== null) rankCounts.set(rank, (rankCounts.get(rank) ?? 0) + 1)
  const query = search.trim().toLowerCase()
  const pitch = /^(?:pitch\s*|#\s*)?(\d+)$/.exec(query)?.[1]
  const matches = (team: Standing) => team.name.toLowerCase().includes(query) || Number(pitch) === team.pitchOrder
  const ranked = filter === 'awaiting' ? [] : order.ranked.filter(matches)
  const awaiting = filter === 'ranked' ? [] : order.awaiting.filter(matches)
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: `All ${teams.length}` },
    { value: 'ranked', label: `Ranked ${order.ranked.length}` },
    { value: 'awaiting', label: `Awaiting ${order.awaiting.length}` },
  ]

  return <div className="pr-board">
    <header className="pr-board-header">
      <div><h1>Leaderboard</h1><p>{standings.status === 'COMPLETED'
        ? 'Final. Judging has closed and every ballot is counted.'
        : 'Provisional. A team is ranked once every judge has submitted.'}</p></div>
      <div className="pr-board-tally">
        <b>{submittedBallots}</b><span>of {expectedBallots} ballots in</span>
        <progress aria-label="Ballots submitted" value={submittedBallots} max={expectedBallots || 1} />
      </div>
    </header>
    <div className="pr-board-toolbar">
      <Segmented label="Filter standings" options={filters} value={filter} onChange={setFilter} />
      <label className="pr-board-search">
        <Search aria-hidden="true" size={16} />
        <input aria-label="Search teams" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search team or pitch number" />
      </label>
    </div>
    {!!ranked.length && <section aria-labelledby={rankedTitle}>
      <h2 className="pr-board-group-title" id={rankedTitle}>Ranked <span>{ranked.length}</span></h2>
      <ol className="pr-board-ranks" aria-labelledby={rankedTitle} role="list">
        {ranked.map(team => <RankedRow team={team} panel={panel} maximum={maximum} tied={(rankCounts.get(team.rank!) ?? 0) > 1} key={team.id} />)}
      </ol>
      <div className="pr-board-scale"><span>0</span><span>Combined score, common scale to {maximum}</span><span>{maximum}</span></div>
    </section>}
    {!!awaiting.length && <section aria-labelledby={awaitingTitle}>
      <h2 className="pr-board-group-title" id={awaitingTitle}>Awaiting ballots <span>{awaiting.length}</span></h2>
      <ul className="pr-board-awaiting" aria-labelledby={awaitingTitle} role="list">
        {awaiting.map(team => <AwaitingCard team={team} panel={panel} presenter={presenter} key={team.id} />)}
      </ul>
    </section>}
    {!ranked.length && !awaiting.length && <div className="pr-board-empty">
      <p role="status">{search.trim() ? 'No teams match your search.' : filter === 'ranked' ? 'No teams have received every ballot yet.' : filter === 'awaiting' ? 'No teams are awaiting ballots.' : 'No teams are on the leaderboard yet.'}</p>
      {(search || filter !== 'all') && <Button variant="quiet" onClick={() => { setSearch(''); setFilter('all') }}>Reset filters</Button>}
    </div>}
  </div>
}
