import type { Results } from '@pitchrank/contracts/results'
import { ChartNoAxesColumnIncreasing, Download, Printer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { useOrganizerEvent } from '../organizer-event/event-api'
import { downloadResultsCsv, judgeScores } from './results-csv'
import './results.css'

export function ResultsWaiting({ controlRoom }: { controlRoom: string }) {
  const { event } = useOrganizerEvent()
  return <div className="pr-results">
    <PageHead title="Results" />
    <Panel className="pr-results-waiting">
      <span className="pr-results-waiting-icon"><ChartNoAxesColumnIncreasing size={22} aria-hidden="true" /></span>
      <h2>Results appear when judging closes</h2>
      {event?.isCurrent
        ? <Button asChild><Link to={controlRoom}>Go to the control room</Link></Button>
        : <p>Make this event current from the event header to run judging.</p>}
    </Panel>
  </div>
}

export function FinalResults({ results }: { results: Results }) {
  const { name, panel, teams, maximum, maximumPerJudge } = results
  const ballotCount = teams.reduce((sum, team) => sum + team.judgeTotals.length, 0)
  // Every team placed 1st, 2nd or 3rd, so tied teams are never left off the podium.
  const podium = teams.filter(team => team.rank <= 3)

  return <div className="pr-results">
    <PageHead title="Results" help={<>
      <p className="pr-results-event">{name}</p>
      <p>All {ballotCount} ballots counted. Ties share a rank.</p>
    </>} action={<div className="pr-results-actions">
      <Button variant="secondary" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /> Print</Button>
      <Button className="pr-results-export" onClick={() => downloadResultsCsv(results)}><Download size={16} aria-hidden="true" /> Export CSV</Button>
    </div>} />
    {podium.length > 0 && <ol className="pr-results-podium" aria-label="Podium" role="list">
      {podium.map(team => <li key={team.id} className={team.rank === 1 ? 'pr-results-first' : undefined}>
        <p className="pr-results-place">{team.rank}{['st', 'nd', 'rd'][team.rank - 1]}{team.tied && ' · tied'}</p>
        <h2>{team.name}</h2>
        <p className="pr-results-project">{team.project}</p>
        <p className="pr-results-score">{team.total}<small> / {maximum}</small></p>
        <p className="pr-results-podium-average">{team.average.toFixed(1)} avg / judge</p>
      </li>)}
    </ol>}
    <Panel className="pr-results-standings" heading="Full standings" action={<p>Per-judge totals out of {maximumPerJudge}</p>}>
      <div className="pr-table-scroll" role="region" aria-label="Final standings table" tabIndex={0}>
        <table role="table"
          className={'pr-data-table pr-results-table' + (panel.length <= 3 ? ' pr-results-card-table' : '')}
          aria-label="Full standings">
          <thead role="rowgroup"><tr role="row">
            <th role="columnheader" scope="col">Rank</th>
            <th role="columnheader" scope="col">Team</th>
            {panel.map(judge => <th role="columnheader" key={judge.id} className="pr-results-judge-heading" scope="col">{judge.name}</th>)}
            <th role="columnheader" scope="col" className="pr-results-summary-heading">Total</th>
            <th role="columnheader" scope="col" className="pr-results-summary-heading">Avg / judge</th>
            <th role="columnheader" scope="col" aria-label="Percentage">%</th>
          </tr></thead>
          <tbody role="rowgroup">{teams.map(team => <tr role="row" key={team.id}>
            <td role="cell" className="pr-results-rank">
              <span className={team.rank <= 3 ? 'pr-results-top-rank' : undefined}>{team.rank}</span>
              {team.tied && <small>tied</small>}
            </td>
            <th role="rowheader" scope="row">{team.name}<small>Pitch {String(team.pitchOrder).padStart(2, '0')}</small></th>
            {judgeScores(panel, team).map((score, index) => <td role="cell" key={panel[index]!.id} className="pr-results-judge" data-label={panel[index]!.name}>{score ?? '—'}</td>)}
            <td role="cell" className="pr-results-total"><strong>{team.total}</strong></td>
            <td role="cell" className="pr-results-average">{team.average.toFixed(1)}</td>
            <td role="cell" className="pr-results-percent" data-label="%">{team.percentage.toFixed(1)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </Panel>
  </div>
}
