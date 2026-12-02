import { ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { DashboardData } from '@pitchrank/contracts'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { Shell } from '../../shared/ui/shell'
import './dashboard.css'

const actions = {
  NOT_STARTED: 'Evaluate team',
  SUBMITTED: 'View evaluation',
} as const

const states = {
  SETUP: 'Setting up',
  JUDGING: 'Judging in progress',
  COMPLETED: 'Judging completed',
}

const pitchLabel = (order: number) => order.toString().padStart(2, '0')
const pitchTime = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })

interface DashboardProps {
  data: DashboardData
  basePath: string
  signOut?: () => void
  signOutPending?: boolean
  signOutError?: boolean
}

function Presenter({ data, basePath }: DashboardProps) {
  const pitch = data.presenter
  if (data.event.status === 'COMPLETED') {
    return (
      <Panel aria-labelledby="presenter-title" className="pr-presenter-empty">
        <h2 id="presenter-title">Judging is complete</h2>
        <p>All required evaluations have been submitted.</p>
        <Button asChild variant="quiet"><Link to={basePath + '/evaluations'}>Review my evaluations</Link></Button>
      </Panel>
    )
  }
  if (!pitch) {
    return (
      <Panel aria-labelledby="presenter-title" className="pr-presenter-empty">
        <h2 id="presenter-title">No team on stage</h2>
        <p>The organizer will select the next presenter.</p>
        <Button asChild variant="quiet"><Link to={basePath + '/teams'}>Browse teams</Link></Button>
      </Panel>
    )
  }

  const flow = [
    pitch.pitchOrder,
    ...data.upcoming.slice(0, 2).map(team => team.pitchOrder),
  ]
  return (
    <section className="pr-stage" aria-labelledby="presenter-title">
      <div className="pr-stage-copy">
        <div className="pr-stage-meta">
          <Badge tone="stage" dot>Presenting now</Badge>
          <span>Pitch {pitchLabel(pitch.pitchOrder)}</span>
        </div>
        <h2 id="presenter-title">{pitch.name}</h2>
        <p>{pitch.project}</p>
        <div className="pr-stage-actions">
          <Button asChild variant="stage">
            <Link to={basePath + '/evaluate/' + encodeURIComponent(pitch.id)}>
              {actions[pitch.ballotStatus]} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
      <div className="pr-stage-art" aria-hidden="true">
        <div className="pr-stage-rings" />
        <div className="pr-stage-sequence">{flow.map(order => (
          <span key={order} className={order === pitch.pitchOrder ? 'pr-stage-current' : undefined}>{pitchLabel(order)}</span>
        ))}</div>
      </div>
    </section>
  )
}

function Progress({ progress }: { progress: DashboardData['progress'] }) {
  const { submitted, untouched, total } = progress
  const categories = [
    { name: 'Submitted', tone: 'submitted', count: submitted },
    { name: 'Not started', tone: 'remaining', count: untouched },
  ]
  const percent = total ? Math.round(submitted / total * 100) : 0

  return (
    <Panel aria-labelledby="progress-title">
      <div className="pr-panel-heading"><h2 id="progress-title">Your judging progress</h2><span className="pr-percent">{percent}% submitted</span></div>
      <p className="pr-progress-count"><strong>{submitted}</strong> of {total} evaluations submitted</p>
      {total > 0 && total <= 30 && (
        <div className="pr-segments" style={{ '--segment-count': total } as CSSProperties} aria-hidden="true">
          {categories.flatMap(({ tone, count }) => Array.from({ length: count }, (_, index) => <span key={tone + index} data-tone={tone} />))}
        </div>
      )}
      {total > 30 && <progress className="pr-progress-bar" aria-label="Your submitted evaluations" value={submitted} max={total} />}
      <ul className="pr-progress-legend" aria-label="Evaluation status breakdown">
        {categories.map(({ name, tone, count }) => <li key={tone}><i data-tone={tone} aria-hidden="true" /><strong>{count}</strong> {name}</li>)}
      </ul>
    </Panel>
  )
}

function Upcoming({ upcoming, basePath }: { upcoming: DashboardData['upcoming']; basePath: string }) {
  return (
    <Panel aria-labelledby="queue-title">
      <div className="pr-panel-heading">
        <h2 id="queue-title">Up next</h2>
        <Link className="pr-text-link" to={basePath + '/teams'}>All teams <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
      {upcoming.length > 0 ? (
        <ol className="pr-queue" start={upcoming[0]?.pitchOrder}>
          {upcoming.map(team => <li key={team.id}><span className="pr-order">{pitchLabel(team.pitchOrder)}</span><div><strong>{team.name}</strong><small>{team.project}</small></div></li>)}
        </ol>
      ) : <p className="pr-panel-empty">No upcoming pitches.</p>}
    </Panel>
  )
}

function Recent({ recent, basePath }: { recent: DashboardData['recent']; basePath: string }) {
  return (
    <Panel className="pr-recent" aria-labelledby="recent-title">
      <div className="pr-panel-heading">
        <h2 id="recent-title">Recent submissions</h2>
        <Link className="pr-text-link" to={basePath + '/evaluations'}>My evaluations <ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
      {recent.length ? (
        <table aria-labelledby="recent-title">
          <thead><tr><th scope="col">Team / project</th><th scope="col">Submitted at</th><th scope="col">Your score</th></tr></thead>
          <tbody>
            {recent.map(entry => (
              <tr key={entry.team.id}>
                <th scope="row">
                  <Link to={basePath + '/evaluate/' + encodeURIComponent(entry.team.id)}>{entry.team.name}</Link>
                  <small>{entry.team.project}</small>
                </th>
                <td><time dateTime={entry.submittedAt}>{pitchTime.format(new Date(entry.submittedAt))}</time></td>
                <td><strong>{entry.score}</strong> <span>/ {entry.maxScore}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="pr-panel-empty">Your submitted evaluations will appear here.</p>}
    </Panel>
  )
}

export function JudgeDashboard({ data, basePath, ...shell }: DashboardProps) {
  return (
    <Shell basePath={basePath} event={data.event.name} logoUrl={data.event.logoUrl} state={states[data.event.status]} judge={data.viewer} {...shell}>
      <header className="pr-heading">
        <div><h1 className="pr-title">Judging desk</h1><p>Follow the pitches and finish your evaluations.</p></div>
        <Button asChild variant="quiet" className="pr-leaderboard-shortcut"><Link to={basePath + '/leaderboard'}>View leaderboard</Link></Button>
      </header>
      <Presenter data={data} basePath={basePath} />
      <div className="pr-overview-grid">
        <Progress progress={data.progress} />
        <Upcoming upcoming={data.upcoming} basePath={basePath} />
      </div>
      <Recent recent={data.recent} basePath={basePath} />
    </Shell>
  )
}
