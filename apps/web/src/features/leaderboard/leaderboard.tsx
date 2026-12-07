import { Link } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { Standings } from '@pitchrank/contracts/standings'
import { Button } from '../../shared/ui/button'
import { PageHead } from '../../shared/ui/page-head'
import { Panel } from '../../shared/ui/panel'
import { pitchLabel } from '../../shared/ui/run-of-show'
import './leaderboard.css'

type Standing = Standings['teams'][number]
type Presenter = DashboardData['presenter']

function RankedRow({ team, maximum, tied }: { team: Standing; maximum: number; tied: boolean }) {
  const total = team.total ?? 0
  return <li className="pr-board-row">
    <span className="pr-board-rank" data-top={team.rank !== null && team.rank <= 3 || undefined}>
      <span className="sr-only">Rank </span>{team.rank}
    </span>
    <div className="pr-board-team">
      <strong>{team.name}</strong>
      <small>Pitch {pitchLabel(team.pitchOrder)}{tied && ' · tied'}</small>
    </div>
    <progress className="pr-board-bar" aria-label={`Score for ${team.name}`}
      aria-valuetext={`${total} of ${maximum}`} value={total} max={maximum || 1} />
    <p className="pr-board-total"><strong>{total}</strong> <small>/ {maximum}</small></p>
  </li>
}

export function Leaderboard({ standings, presenter = null }: { standings: Standings; presenter?: Presenter }) {
  const final = standings.status === 'COMPLETED'
  const open = standings.status === 'JUDGING'
  const { teams, maximum, panel } = standings
  const ranked = teams.filter(team => team.rank !== null && team.total !== null)
    .toSorted((a, b) => a.rank! - b.rank! || a.pitchOrder - b.pitchOrder)
  const waiting = teams.filter(team => team.rank === null
    && (team.submitted > 0 || presenter !== null && team.pitchOrder <= presenter.pitchOrder))
    .toSorted((a, b) => a.pitchOrder - b.pitchOrder)
  const viewer = panel.find(judge => judge.viewer)
  const rankCounts = new Map<number, number>()
  for (const { rank } of ranked) if (rank !== null) rankCounts.set(rank, (rankCounts.get(rank) ?? 0) + 1)

  return <div className="pr-board">
    <PageHead title={final ? 'Final' : 'Leaderboard'} help={final ? 'Judging has closed and every ballot is counted.'
      : 'Teams appear once every judge has submitted for them. Not final until judging closes.'} />
    <Panel className="pr-board-ranked" aria-label="Ranked teams" padded={false}>
      {ranked.length ? <ol aria-label="Ranked teams">
        {ranked.map(team => <RankedRow team={team} maximum={maximum} tied={(rankCounts.get(team.rank!) ?? 0) > 1} key={team.id} />)}
      </ol> : <p className="pr-board-empty">No teams have received every ballot yet.</p>}
    </Panel>
    {!final && waiting.length > 0 && <Panel className="pr-board-waiting" heading="Waiting for ballots">
      <ul aria-label="Waiting for ballots">{waiting.map(team => {
        const youScored = team.scores.some(({ judgeId, score }) => judgeId === viewer?.id && score.state === 'VISIBLE')
        const owes = open && viewer && presenter && team.pitchOrder < presenter.pitchOrder && !youScored
        return <li className="pr-board-row" key={team.id}>
          <span className="pr-board-pitch"><span className="sr-only">Pitch </span>{pitchLabel(team.pitchOrder)}</span>
          <div className="pr-board-team"><strong>{team.name}</strong>
            <small>{team.submitted} of {panel.length} ballots in</small>
          </div>
          {youScored ? <span className="pr-board-status">You scored</span> : owes ?
            <Button asChild size="large"><Link to={'/judge/evaluate/' + encodeURIComponent(team.id)} aria-label={'Score ' + team.name}>Score</Link></Button>
            : presenter?.id === team.id && <span className="pr-board-status">On stage now</span>}
        </li>
      })}</ul>
    </Panel>}
  </div>
}
