import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { judgeTeamsSchema } from '@pitchrank/contracts/teams'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { ReadingState } from '../session/judge-frame'

const statusName = { NOT_STARTED: 'Not started', SUBMITTED: 'Submitted' }
const statusOrder = { NOT_STARTED: 0, SUBMITTED: 1 }

export function TeamDirectory({ data, mine }: { data: JudgeTeams; mine: boolean }) {
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('pitch')
  const q = input.trim().toLowerCase()
  const roster = data.teamSummaries.filter(team => !mine || team.ballotStatus === 'SUBMITTED')
  const results = roster.filter(team => {
    const key = team.name + ' ' + team.project + ' ' + String(team.pitchOrder).padStart(2, '0')
    return (filter === 'all' || team.ballotStatus === filter) && key.toLowerCase().includes(q)
  }).sort((a, b) => (sort === 'status' ? statusOrder[a.ballotStatus] - statusOrder[b.ballotStatus] : 0) || a.pitchOrder - b.pitchOrder)
  return <>
    <header className="pr-heading"><div><h1 className="pr-title">{mine ? 'My evaluations' : 'Participating teams'}</h1>
      <p>{mine ? 'Review your submitted evaluations.' : 'Find a team and see which evaluations are ready or still outstanding.'}</p></div></header>
    <Panel className="pr-table-panel" aria-label="Team roster">
      <div className="pr-controls">
        <label className="pr-field">Search teams<input type="search" value={input} onChange={event => setInput(event.target.value)} placeholder="Name, project or number" /></label>
        {!mine && <label className="pr-field">Your status<select value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">All statuses</option>
          {Object.entries(statusName).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>}
        {!mine && <label className="pr-field">Sort by<select value={sort} onChange={event => setSort(event.target.value)}><option value="pitch">Presentation order</option><option value="status">Your status</option></select></label>}
      </div>
      <p role="status" className="pr-directory-count">{results.length} of {roster.length} teams</p>
      {results.length ? <div className="pr-table-scroll">
        <table className="pr-data-table pr-roster">
          <thead><tr><th scope="col">Team</th>{!mine && <th scope="col">Your status</th>}<th scope="col" className="pr-roster-panel-status">Panel</th><th scope="col">Evaluation</th></tr></thead>
          <tbody>{results.map(team => {
            const status = team.ballotStatus
            const action = status === 'SUBMITTED' ? 'View' : 'Evaluate'
            return <tr key={team.id}>
              <th scope="row"><small>Pitch {String(team.pitchOrder).padStart(2, '0')}</small><Link className="pr-team-name" to={'/judge/teams/' + encodeURIComponent(team.id)}>{team.name}</Link>{team.project !== team.name && <small>{team.project}</small>}</th>
              {!mine && <td><Badge tone={status === 'SUBMITTED' ? 'good' : 'neutral'}>{statusName[status]}</Badge></td>}
              <td className="pr-roster-panel-status">{team.panelSubmitted} / {data.panelSize}<small>submitted</small></td>
              <td><Button variant="quiet" asChild><Link aria-label={action + ' ' + team.name} to={'/judge/evaluate/' + encodeURIComponent(team.id)}>{action}</Link></Button></td>
            </tr>
          })}</tbody>
        </table>
      </div> : <div className="pr-state-note"><h2>{q || filter !== 'all' ? 'No matching teams' : mine ? 'No evaluations yet' : 'No teams yet'}</h2>
        <p>{q || filter !== 'all' ? 'Change the search or status filter.' : mine ? 'Open the team roster to start scoring.' : 'Teams will appear here when the organizer adds them.'}</p>
        {q || filter !== 'all' ? <Button variant="quiet" onClick={() => { setInput(''); setFilter('all') }}>Reset filters</Button>
          : mine && <Button variant="quiet" asChild><Link to="/judge/teams">Browse teams</Link></Button>}
      </div>}
    </Panel>
  </>
}

export function TeamsResource({ userId, mine }: { userId: string; mine: boolean }) {
  const key = ['judge-teams', userId]
  const results = useQuery({ queryKey: key, queryFn: ({ signal }) => request('/judge/teams', judgeTeamsSchema, { signal }), retry: false, ...eventRefresh })
  if (results.isPending) return <ReadingState title="Loading teams" />
  if (!results.data || results.error instanceof ApiError && [401, 403].includes(results.error.status)) return <ReadingState title="Teams unavailable" error={results.error} retry={() => void results.refetch()} />
  return <TeamDirectory data={results.data} mine={mine} />
}
