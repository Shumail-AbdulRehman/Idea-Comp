import type { Results } from '@pitchrank/contracts/results'
import { Download, Info, Printer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { pitchLabel } from '../../shared/ui/run-of-show'
import { nameInitials } from '../../shared/ui/utils'
import { downloadResultsCsv, judgeScores } from './results-csv'
import './results.css'

export function ResultsWaiting({ setup }: { setup: string }) {
  return <div className="pr-results">
    <PageHead title="Results" />
    <Panel className="pr-results-waiting">
      <h2>Results appear once judging starts</h2>
      <Button asChild variant="secondary" size="large"><Link to={setup}>Open setup</Link></Button>
    </Panel>
  </div>
}

function StandingsTable({ results, heading }: { results: Results; heading: string }) {
  const { panel, teams, maximumPerJudge } = results
  return <Panel className="pr-results-standings" heading={heading} action={<p>Per-judge totals out of {maximumPerJudge}</p>}>
    {teams.length ? <div className="pr-table-scroll" role="region" aria-label={heading + ' table'} tabIndex={0}>
      <table className="pr-data-table pr-results-table" aria-label={heading}>
        <thead><tr>
          <th scope="col">Rank</th><th scope="col">Team</th>
          {panel.map(judge => <th key={judge.id} className="pr-results-judge" scope="col" title={judge.name} aria-label={judge.name}>
            {nameInitials(judge.name)}
          </th>)}
          <th scope="col">Total</th>
          <th scope="col" className="pr-results-average">Avg / judge</th>
        </tr></thead>
        <tbody>{teams.map(team => <tr key={team.id}>
          <td className="pr-results-rank"><span className={team.rank <= 3 ? 'pr-results-top-rank' : undefined}>{team.rank}</span>
            {team.tied && <small>tied</small>}</td>
          <th scope="row">{team.name}<small>Pitch {pitchLabel(team.pitchOrder)}</small></th>
          {judgeScores(panel, team).map((score, index) => <td key={panel[index]!.id} className="pr-results-judge">{score ?? '—'}</td>)}
          <td><strong>{team.total}</strong></td>
          <td className="pr-results-average">{team.average.toFixed(1)}</td>
        </tr>)}</tbody>
      </table>
    </div> : <p className="pr-results-empty">No teams have received every ballot yet.</p>}
  </Panel>
}

export function FinalResults({ results, remainingPitchIds, onReopen }: {
  results: Results
  remainingPitchIds?: ReadonlySet<string>
  onReopen?: () => void
}) {
  const final = results.status === 'COMPLETED'
  const { panel, teams, maximum } = results
  const ballotCount = teams.reduce((sum, team) => sum + team.judgeTotals.length, 0)
  const podium = teams.filter(team => team.rank <= 3)
  const waiting = results.waiting ?? []
  const awaitingBallots = waiting.filter(team => !remainingPitchIds?.has(team.id)).length
  const remaining = remainingPitchIds?.size
  const help = final ? `All ${ballotCount} ballots counted. Ranked by total score. Ties share a rank.`
    : `A team is ranked once all ${panel.length} ${panel.length === 1 ? 'judge has' : 'judges have'} submitted for it. Final results appear when you close judging.`

  return <div className="pr-results">
    <PageHead title={final ? 'Final results' : 'Standings so far'} help={<>
      <p className="pr-results-event">{results.name}</p><p>{help}</p>
    </>} action={final && <div className="pr-results-actions">
      {onReopen && <Button variant="quiet" size="large" onClick={onReopen}>Reopen judging</Button>}
      <Button variant="secondary" size="large" onClick={() => window.print()}><Printer size={16} aria-hidden="true" />Print</Button>
      <Button className="pr-results-export" size="large" onClick={() => downloadResultsCsv(results)}>
        <Download size={16} aria-hidden="true" />Export CSV
      </Button>
    </div>} />
    {!final && <p className="pr-results-note" role="note"><Info size={16} aria-hidden="true" />
      <span><strong>Not final.</strong> {teams.length} {teams.length === 1 ? 'team' : 'teams'} ranked, {awaitingBallots} waiting for ballots
        {remaining !== undefined && `, ${remaining} still to pitch`}.</span>
    </p>}
    {podium.length > 0 && <ol className="pr-results-podium" aria-label="Podium" role="list">
      {podium.map(team => <li key={team.id} className={team.rank === 1 ? 'pr-results-first' : undefined}>
        <p className="pr-results-place">{team.rank}{['st', 'nd', 'rd'][team.rank - 1]}{team.tied && ' · tied'}</p>
        <h2>{team.name}</h2>
        <p className="pr-results-project">{team.project}</p>
        <p className="pr-results-score">{team.total}<small> / {maximum}</small></p>
        <p className="pr-results-podium-average">{team.average.toFixed(1)} average per judge</p>
      </li>)}
    </ol>}
    <StandingsTable results={results} heading={final ? 'Full standings' : 'Ranked teams'} />
    {!final && waiting.length > 0 && <Panel heading="Waiting for ballots" className="pr-results-missing">
      <ul>{waiting.map(team => <li key={team.id}>
        <span className="pr-results-pitch">{pitchLabel(team.pitchOrder)}</span>
        <div><strong>{team.name}</strong><small>{team.project}</small></div>
        <progress value={team.submitted} max={panel.length}
          aria-label={`Ballots for ${team.name}`} aria-valuetext={`${team.submitted} of ${panel.length}`} />
        <Badge tone="warn">{panel.length - team.submitted} to go</Badge>
      </li>)}</ul>
    </Panel>}
  </div>
}
