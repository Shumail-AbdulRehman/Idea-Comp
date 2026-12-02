import { ArrowRight, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts/dashboard'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { pitchLabel, RunOfShow } from './run-of-show'
import './dashboard.css'

type Team = JudgeTeams['teamSummaries'][number]

interface DashboardProps {
  data: DashboardData
  teams: JudgeTeams['teamSummaries']
  basePath: string
}

function Stage({ data, basePath }: Pick<DashboardProps, 'data' | 'basePath'>) {
  const { event, presenter, progress, upcoming } = data
  if (event.status === 'COMPLETED' || !presenter) {
    const complete = event.status === 'COMPLETED'
    const next = upcoming[0]
    return (
      <Panel className="pr-desk-stage pr-desk-stage-clear" aria-labelledby="desk-stage-title">
        <div aria-live="polite" aria-atomic="true">
          <h1 id="desk-stage-title">{complete ? 'Judging is complete' : 'Stage is clear'}</h1>
          <p>{complete
            ? 'All required ballots have been submitted.'
            : 'The organizer will bring up the next team.'}
            {!complete && next && <> Pitch {pitchLabel(next.pitchOrder)}, {next.name}, is next in the run of show.</>}
          </p>
        </div>
        <Button asChild variant="secondary" size="large">
          <Link to={basePath + (complete ? '/evaluations' : '/teams')}>
            {complete ? 'Review your ballots' : 'Browse teams'}
          </Link>
        </Button>
      </Panel>
    )
  }

  const teamPath = encodeURIComponent(presenter.id)
  return (
    <Panel className="pr-desk-stage" aria-labelledby="desk-stage-title">
      <div aria-live="polite" aria-atomic="true">
        <Badge className="pr-desk-stage-cue" tone="live" dot>
          On stage · Pitch {pitchLabel(presenter.pitchOrder)} of {progress.total}
        </Badge>
        <h1 id="desk-stage-title" key={presenter.id}>{presenter.name}</h1>
        <p>{presenter.project}</p>
      </div>
      <div className="pr-desk-stage-actions">
        <Button asChild variant="live" size="large">
          <Link to={basePath + '/evaluate/' + teamPath}>
            {presenter.ballotStatus === 'SUBMITTED' ? 'View your ballot' : 'Score this pitch'}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="ghost-on-dark">
          <Link to={basePath + '/teams/' + teamPath}>Team brief</Link>
        </Button>
      </div>
    </Panel>
  )
}

function OwedBallots({ teams, basePath }: { teams: Team[]; basePath: string }) {
  return (
    <Panel className="pr-desk-owed" heading={
      <><TriangleAlert size={18} aria-hidden="true" /> You still owe {teams.length} {teams.length === 1 ? 'ballot' : 'ballots'}</>
    }>
      <ul>
        {teams.map(team => (
          <li key={team.id}>
            <span className="pr-desk-pitch-number" aria-label={'Pitch ' + team.pitchOrder}>{pitchLabel(team.pitchOrder)}</span>
            <strong>{team.name}</strong>
            <Button asChild variant="quiet">
              <Link to={basePath + '/evaluate/' + encodeURIComponent(team.id)} aria-label={'Score now: ' + team.name}>Score now</Link>
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function CardLink({ to, children }: { to: string; children: string }) {
  return (
    <Link className="pr-desk-card-link" to={to}>
      <span>{children}</span><ArrowRight size={15} aria-hidden="true" />
    </Link>
  )
}

function Upcoming({ upcoming, basePath }: { upcoming: DashboardData['upcoming']; basePath: string }) {
  return (
    <Panel className="pr-desk-card"
      heading="Up next"
      action={<CardLink to={basePath + '/teams'}>All teams</CardLink>}>
      {upcoming.length ? (
        <ol className="pr-desk-upcoming" start={upcoming[0]?.pitchOrder}>
          {upcoming.map(team => (
            <li key={team.id} value={team.pitchOrder}>
              <span className="pr-desk-pitch-number" aria-hidden="true">{pitchLabel(team.pitchOrder)}</span>
              <div><strong>{team.name}</strong><small>{team.project}</small></div>
            </li>
          ))}
        </ol>
      ) : <p className="pr-desk-empty">No upcoming pitches.</p>}
    </Panel>
  )
}

const sentTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })

function Recent({ recent, basePath }: { recent: DashboardData['recent']; basePath: string }) {
  return (
    <Panel className="pr-desk-card pr-desk-recent"
      heading="Your recent ballots"
      action={<CardLink to={basePath + '/evaluations'}>All ballots</CardLink>}>
      {recent.length ? (
        <table aria-label="Your recent ballots">
          <thead><tr><th scope="col">Team</th><th scope="col">Sent</th><th scope="col">Your score</th></tr></thead>
          <tbody>
            {recent.map(({ team, submittedAt, score, maxScore }) => (
              <tr key={team.id}>
                <th scope="row">
                  <Link to={basePath + '/evaluate/' + encodeURIComponent(team.id)}>{team.name}</Link>
                  <small>Pitch {pitchLabel(team.pitchOrder)}</small>
                </th>
                <td><time dateTime={submittedAt}>{sentTime.format(new Date(submittedAt))}</time></td>
                <td><strong>{score}</strong> <span>/ {maxScore}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="pr-desk-empty">Your submitted ballots will appear here.</p>}
    </Panel>
  )
}

export function JudgeDashboard({ data, teams, basePath }: DashboardProps) {
  const presenter = data.event.status === 'JUDGING' ? data.presenter : null
  const ordered = teams.toSorted((left, right) => left.pitchOrder - right.pitchOrder)
  const owed = presenter
    ? ordered.filter(team => team.pitchOrder < presenter.pitchOrder && team.ballotStatus !== 'SUBMITTED')
    : []

  return (
    <div className="pr-judge-desk">
      <Stage data={data} basePath={basePath} />
      <RunOfShow teams={ordered} presenterId={presenter?.id} owed={owed} progress={data.progress} basePath={basePath} />
      <div className="pr-desk-grid">
        <div className="pr-desk-queue">
          {owed.length > 0 && <OwedBallots teams={owed} basePath={basePath} />}
          <Upcoming upcoming={data.upcoming} basePath={basePath} />
        </div>
        <Recent recent={data.recent} basePath={basePath} />
      </div>
    </div>
  )
}
