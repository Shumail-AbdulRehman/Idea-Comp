import { useRef, useState } from 'react'
import type { Standings } from '@pitchrank/contracts/standings'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'

type Standing = Standings['teams'][number]
type Filter = 'all' | 'ranked' | 'awaiting'

const labelFor = (judge: Standings['panel'][number]) => judge.viewer ? 'You' : 'Judge ' + judge.seat

function scoreFor(team: Standing, judgeId: string) {
  const score = team.scores.find(ballot => ballot.judgeId === judgeId)?.score
  return score?.state === 'VISIBLE' ? score.points : score?.state === 'HIDDEN' ? 'Hidden' : 'Pending'
}

function Placements({ teams, maximum }: { teams: Standing[]; maximum: number }) {
  const podium = ([1, 2, 3] as const).flatMap((rank, index) => {
    const group = teams.filter(team => team.rank === rank)
    const lead = group[0]
    return lead?.total === null || !lead ? [] : [{ rank, group, label: ['1st place', '2nd place', '3rd place'][index], points: lead.total }]
  })
  return <Panel className="pr-placements" aria-labelledby="placements-title">
    <header className="pr-panel-heading"><h2 id="placements-title">Top placements</h2><small>Combined score out of {maximum}</small></header>
    {podium.length ? <ol className="pr-placement-grid">{podium.map(({ rank, group, label, points }) => <li key={rank} data-rank={rank}>
      <div className="pr-placement-label"><span aria-hidden="true">{rank}</span><strong>{label}</strong>{group.length > 1 && <Badge>Tie</Badge>}</div>
      <h3>{group.map(team => team.name).join(', ')}</h3>
      <div className="pr-placement-score"><strong>{points}</strong><span> / {maximum}</span></div>
      <progress className="pr-placement-bar" aria-label={label + ' combined score'} value={points} max={maximum} />
    </li>)}</ol> : <p className="pr-state-note">The first team will appear here after all three judges submit.</p>}
  </Panel>
}

function TeamTable({ title, teams, panel, maximum, tied }: {
  title: string; teams: Standing[]; panel: Standings['panel']; maximum: number; tied: ReadonlySet<number>
}) {
  if (!teams.length) return null
  return <section className="pr-standing-group">
    <h3>{title} <small>{teams.length}</small></h3>
    <table className="pr-data-table" aria-label={title}>
      <thead><tr><th scope="col">Rank</th><th scope="col">Team</th>
        {panel.map(judge => <th scope="col" className="pr-standing-judge" key={judge.id}>{labelFor(judge)}</th>)}
        <th className="pr-standing-total" scope="col">Total score</th><th scope="col" className="pr-standing-ballots">Ballots</th>
      </tr></thead>
      <tbody>{teams.map(team => <tr key={team.id}>
        <td>{team.rank ? <span className="pr-table-rank" data-rank={team.rank}>{team.rank}</span> : <span aria-label="Unranked">–</span>}</td>
        <th scope="row"><div className="pr-standing-name">{team.name}{team.rank !== null && tied.has(team.rank) && <Badge>Tie</Badge>}</div><small>{team.project}</small>
          <details className="pr-standing-breakdown"><summary>Judge scores</summary><dl>
            {panel.map(judge => <div key={judge.id}><dt>{labelFor(judge)}</dt><dd>{scoreFor(team, judge.id)}</dd></div>)}
            <div><dt>Submitted</dt><dd>{team.submitted} / {panel.length}</dd></div>
          </dl></details>
        </th>
        {panel.map(judge => <td className="pr-standing-judge" key={judge.id}>{scoreFor(team, judge.id)}</td>)}
        <td className="pr-standing-total">{team.total === null ? <span aria-label="No combined score">–</span> : <><strong>{team.total}</strong> / {maximum}<small>{team.percentage?.toFixed(2)}%</small></>}</td>
        <td className="pr-standing-ballots">{team.submitted} / {panel.length}<small>submitted</small></td>
      </tr>)}</tbody>
    </table>
  </section>
}

export function Leaderboard({ standings }: { standings: Standings }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const title = useRef<HTMLHeadingElement>(null)
  const filterInput = useRef<HTMLInputElement>(null)
  const { teams, expectedBallots, submittedBallots, maximum, panel } = standings
  const ranked = teams.filter(team => team.rank !== null)
  const pending = teams.filter(team => team.rank === null)
  const rankCounts = new Map<number, number>()
  for (const team of ranked) if (team.rank !== null) rankCounts.set(team.rank, (rankCounts.get(team.rank) ?? 0) + 1)
  const tied = new Set([...rankCounts].filter(([, count]) => count > 1).map(([rank]) => rank))
  const q = search.trim().toLowerCase()
  const matches = (team: Standing) => [team.name, team.project, String(team.pitchOrder).padStart(2, '0')].join(' ').toLowerCase().includes(q)
  const found = {
    ranked: filter !== 'awaiting' ? ranked.filter(matches) : [],
    pending: filter !== 'ranked' ? pending.filter(matches) : [],
  }
  const count = found.ranked.length + found.pending.length
  const percent = expectedBallots ? Math.round(submittedBallots / expectedBallots * 100) : 0
  const filters = [
    ['all', 'All teams', teams.length],
    ['ranked', 'Ranked', ranked.length],
    ['awaiting', 'Awaiting', pending.length],
  ] as const
  return <>
    <header className="pr-heading">
      <div><h1 className="pr-title">Live leaderboard</h1><p>Teams enter the rankings when all three judges submit a ballot.</p></div>
      <div className="pr-leaderboard-status">
        <Badge tone={standings.status === 'COMPLETED' ? 'good' : 'neutral'}>{standings.status === 'COMPLETED' ? 'Final standings' : 'Provisional standings'}</Badge>
        <Button variant="quiet" className="pr-standings-jump" onClick={() => {
          title.current?.scrollIntoView({ block: 'start' })
          title.current?.focus({ preventScroll: true })
        }}>View standings</Button>
      </div>
    </header>
    <Panel className="pr-leaderboard-metrics" aria-label="Judging progress">
      <div><span>Participating teams</span><strong>{teams.length}</strong></div>
      <div><span>Ranked teams</span><strong>{ranked.length}</strong></div>
      <div><span>Pending ballots</span><strong>{expectedBallots - submittedBallots}</strong></div>
      <div><span>Ballots submitted</span><div className="pr-ballots-total"><strong>{submittedBallots} <small>/ {expectedBallots}</small></strong><b>{percent}%</b></div>
        <progress aria-label="Ballots submitted" value={submittedBallots} max={expectedBallots || 1} /></div>
    </Panel>
    <Placements teams={ranked} maximum={maximum} />
    <Panel className="pr-table-panel" aria-labelledby="standings-title">
      <div className="pr-standings-toolbar">
        <div><h2 id="standings-title" tabIndex={-1} ref={title}>Standings</h2><p role="status">Showing {count} of {teams.length} teams</p></div>
        <div className="pr-standing-filters" role="group" aria-label="Filter standings">
          {filters.map(([key, label, amount]) => <Button key={key} variant="quiet" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <small>{amount}</small></Button>)}
        </div>
        <label className="pr-field">Search teams<input ref={filterInput} type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, project or number" /></label>
      </div>
      {count ? <>
        <TeamTable title="Ranked teams" teams={found.ranked} panel={panel} maximum={maximum} tied={tied} />
        <TeamTable title="Awaiting submissions" teams={found.pending} panel={panel} maximum={maximum} tied={tied} />
        {!!found.pending.length && <p className="pr-standing-note">Peer scores appear after you submit your evaluation for that team.</p>}
      </> : <div className="pr-state-note"><h2>No teams found</h2><p>Try a different search or show all teams.</p>
        <Button variant="quiet" onClick={() => { setSearch(''); setFilter('all'); filterInput.current?.focus() }}>Reset filters</Button></div>}
    </Panel>
  </>
}
