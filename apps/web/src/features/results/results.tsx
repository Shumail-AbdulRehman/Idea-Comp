import type { Results } from '@pitchrank/contracts/results'
import { Download, Printer } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { downloadResultsCsv, judgeScores } from './results-csv'
import './results.css'

export function ResultsWaiting({ controlRoom }: { controlRoom: string }) {
  return <Panel className="pr-results-waiting">
    <h1>Results appear when judging closes</h1>
    <Button asChild variant="secondary"><Link to={controlRoom}>Go to the control room</Link></Button>
  </Panel>
}

export function FinalResults({ results, navigation }: { results: Results; navigation?: ReactNode }) {
  const { name, panel, teams, maximum, maximumPerJudge } = results
  const ballotCount = teams.reduce((sum, team) => sum + team.judgeTotals.length, 0)
  // Every team placed 1st, 2nd or 3rd, so tied teams are never left off the podium.
  const podium = teams.filter(team => team.rank <= 3)

  return <div className="pr-results">
    <header className="pr-results-head">
      <div>
        <h1>Final results</h1>
        <p className="pr-results-event">{name}</p>
        <p>All {ballotCount} ballots counted. Ties share a rank.</p>
      </div>
      <div className="pr-results-actions">
        <Button variant="secondary" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print</Button>
        <Button onClick={() => downloadResultsCsv(results)}><Download size={16} aria-hidden="true" /> Export CSV</Button>
      </div>
    </header>
    {navigation}
    {podium.length > 0 && <ol className="pr-results-podium" aria-label="Podium" role="list">
      {podium.map(team => <li key={team.id} className={team.rank === 1 ? 'pr-results-first' : undefined}>
        <p className="pr-results-place">{team.rank}{['st', 'nd', 'rd'][team.rank - 1]}{team.tied && ' · tied'}</p>
        <h2>{team.name}</h2>
        <p className="pr-results-project">{team.project}</p>
        <p className="pr-results-score">{team.total}<small> / {maximum}</small></p>
      </li>)}
    </ol>}
    <Panel className="pr-results-standings" heading="Full standings" action={<p>Per-judge totals out of {maximumPerJudge}</p>}>
      <div className="pr-table-scroll" role="region" aria-label="Final standings table" tabIndex={0}>
        <table className="pr-data-table pr-results-table" aria-label="Full standings">
          <thead><tr>
            <th scope="col">Rank</th>
            <th scope="col">Team</th>
            {panel.map(judge => <th key={judge.id} scope="col">{judge.name}</th>)}
            <th scope="col">Total</th>
            <th scope="col" aria-label="Percentage">%</th>
          </tr></thead>
          <tbody>{teams.map(team => <tr key={team.id}>
            <td className="pr-results-rank" data-label="Rank">
              <span className={team.rank <= 3 ? 'pr-results-top-rank' : undefined}>{team.rank}</span>
              {team.tied && <small>tied</small>}
            </td>
            <th scope="row">{team.name}<small>Pitch {String(team.pitchOrder).padStart(2, '0')}</small></th>
            {judgeScores(panel, team).map((score, index) => <td key={panel[index]!.id} className="pr-results-judge" data-label={panel[index]!.name}>{score ?? '—'}</td>)}
            <td className="pr-results-total" data-label="Total"><strong>{team.total}</strong></td>
            <td className="pr-results-percent" data-label="%">{team.percentage.toFixed(1)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </Panel>
  </div>
}
