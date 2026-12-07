import { useId } from 'react'
import { ArrowRight, FileText, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { usePageFreshness } from '../../shared/ui/page-state'
import { Panel } from '../../shared/ui/panel'
import { pitchLabel, RunOfShow, type RunOfShowTeam } from '../../shared/ui/run-of-show'
import { owedJudgeTeams } from '../session/judge-frame'
import './dashboard.css'

type Team = JudgeTeams['teamSummaries'][number]
type Score = { score: number; maxScore: number }
type DashboardProps = {
  data: DashboardData
  teams: Team[]
  basePath: string
  submittedPresenter?: Score
}

function Stage({ data, basePath, submittedPresenter }: Pick<DashboardProps, 'data' | 'basePath' | 'submittedPresenter'>) {
  const title = useId()
  const { event, presenter, progress } = data
  if (event.status !== 'JUDGING' || !presenter) {
    const complete = event.status === 'COMPLETED'
    return <section className="pr-desk-stage pr-desk-stage-clear" aria-labelledby={title}>
      <div aria-live="polite">
        <h1 id={title}>{complete ? 'Judging is complete' : 'Waiting for the next pitch'}</h1>
        <p>{complete ? 'All required ballots have been submitted.' : 'The organizer will bring up the next team.'}</p>
      </div>
      <Button asChild variant="secondary" size="large">
        <Link to={basePath + (complete ? '/teams?filter=scored' : '/teams')}>{complete ? 'Review your ballots' : 'Browse teams'}</Link>
      </Button>
    </section>
  }

  const teamPath = encodeURIComponent(presenter.id)
  const scored = presenter.ballotStatus === 'SUBMITTED'
  return <section className="pr-desk-stage" aria-labelledby={title}>
    <div className="pr-desk-stage-main" aria-live="polite" aria-atomic="true" key={presenter.id}>
      <h1 id={title}><span aria-hidden="true">{pitchLabel(presenter.pitchOrder)}</span>{presenter.name}</h1>
      <p className="pr-desk-stage-status">
        <Badge tone="live" dot>On stage now</Badge><span>{presenter.project}</span><span>Pitch {presenter.pitchOrder} of {progress.total}</span>
      </p>
    </div>
    <div className="pr-desk-stage-actions">
      <p>{scored ? 'You scored this pitch' : 'Your ballot for this pitch'}</p>
      {scored && submittedPresenter && <p className="pr-desk-stage-score">
        <strong>{submittedPresenter.score}</strong> / {submittedPresenter.maxScore}
      </p>}
      <Button asChild variant={scored ? 'secondary' : 'live'} size="large">
        <Link to={basePath + '/evaluate/' + teamPath}>
          {scored ? 'View your ballot' : `Score ${presenter.name}`} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </Button>
      <Button asChild variant="ghost-on-dark" size="large">
        <Link to={basePath + '/teams/' + teamPath}><FileText size={16} aria-hidden="true" />Read the team brief</Link>
      </Button>
    </div>
  </section>
}

function OwedBallots({ teams, basePath }: { teams: Team[]; basePath: string }) {
  return <Panel className="pr-desk-owed" heading={
    <><TriangleAlert size={18} aria-hidden="true" />You still owe {teams.length} {teams.length === 1 ? 'ballot' : 'ballots'}</>
  }>
    <ul>{teams.map(team => <li key={team.id}>
      <Link to={basePath + '/evaluate/' + encodeURIComponent(team.id)} aria-label={'Score ' + team.name}>
        <strong>{pitchLabel(team.pitchOrder)}</strong> {team.name} <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </li>)}</ul>
  </Panel>
}

function CardLink({ to, children }: { to: string; children: string }) {
  return <Link className="pr-desk-card-link" to={to}>{children}<ArrowRight size={15} aria-hidden="true" /></Link>
}

function Upcoming({ upcoming, basePath }: { upcoming: DashboardData['upcoming']; basePath: string }) {
  return <Panel className="pr-desk-card" heading="Up next" action={<CardLink to={basePath + '/teams'}>All teams</CardLink>}>
    {upcoming.length ? <ol aria-label="Upcoming pitches">
      {upcoming.slice(0, 3).map(team => <li key={team.id}>
        <span className="pr-desk-pitch-number" aria-hidden="true">{pitchLabel(team.pitchOrder)}</span>
        <div><strong>{team.name}</strong><small>{team.project}</small></div>
        <Link className="pr-desk-card-link" to={basePath + '/teams/' + encodeURIComponent(team.id)} aria-label={'Brief for ' + team.name}>Brief</Link>
      </li>)}
    </ol> : <p className="pr-desk-empty">No upcoming pitches.</p>}
  </Panel>
}

function Recent({ recent, basePath }: { recent: DashboardData['recent']; basePath: string }) {
  return <Panel className="pr-desk-card" heading="Your latest ballots" action={<CardLink to={basePath + '/teams?filter=scored'}>All scored</CardLink>}>
    {recent.length ? <ul aria-label="Latest submitted ballots">
      {recent.slice(0, 3).map(({ team, score, maxScore }) => <li key={team.id}>
        <span className="pr-desk-pitch-number" aria-hidden="true">{pitchLabel(team.pitchOrder)}</span>
        <div>
          <Link className="pr-desk-card-link pr-desk-ballot-link" to={basePath + '/evaluate/' + encodeURIComponent(team.id)}>{team.name}</Link>
          <small>Submitted · final</small>
        </div>
        <span className="pr-desk-score"><strong>{score}</strong> / {maxScore}</span>
      </li>)}
    </ul> : <p className="pr-desk-empty">Your submitted ballots will appear here.</p>}
  </Panel>
}

export function JudgeDashboard({ data, teams, basePath, submittedPresenter }: DashboardProps) {
  const freshness = usePageFreshness()
  const presenter = data.event.status === 'JUDGING' ? data.presenter : null
  const ordered = teams.toSorted((left, right) => left.pitchOrder - right.pitchOrder)
  const owed = owedJudgeTeams(data, { competitionId: data.event.id, panelSize: data.viewer.panelSize, teamSummaries: ordered })
  const owedIds = new Set(owed.map(team => team.id))
  const recentScores = new Map(data.recent.map(ballot => [ballot.team.id, ballot]))
  const show: RunOfShowTeam[] = ordered.map(team => {
    const base = { pitchOrder: team.pitchOrder, href: basePath + '/teams/' + encodeURIComponent(team.id) }
    const label = `Pitch ${team.pitchOrder}, ${team.name}`
    if (team.id === presenter?.id) return { ...base, state: 'onstage', label: 'Live', accessibleName: label + ', on stage' }
    if (team.ballotStatus === 'SUBMITTED') return { ...base, state: 'scored', label: '', score: recentScores.get(team.id)?.score, accessibleName: label + ', scored' }
    if (owedIds.has(team.id)) return { ...base, state: 'owed', label: 'Owed', accessibleName: label + ', owed' }
    return { ...base, state: 'upcoming', label: '', accessibleName: label + ', upcoming' }
  })
  return <div className="pr-judge-desk">
    {freshness?.state === 'reconnecting' && <p className="pr-desk-offline" role="status">
      Connection lost. Showing data from {freshness.seconds} seconds ago. Scores you enter stay on this device.
    </p>}
    <Stage data={data} basePath={basePath} submittedPresenter={submittedPresenter ?? recentScores.get(presenter?.id ?? '')} />
    {owed.length > 0 && <OwedBallots teams={owed} basePath={basePath} />}
    <RunOfShow teams={show} summary={`${data.progress.submitted} of ${data.progress.total} scored by you`} />
    <div className="pr-desk-grid"><Upcoming upcoming={data.upcoming} basePath={basePath} /><Recent recent={data.recent} basePath={basePath} /></div>
  </div>
}
