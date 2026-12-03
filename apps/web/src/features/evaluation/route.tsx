import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { ballotSchema } from '@pitchrank/contracts/ballot'
import { judgeTeamsSchema } from '@pitchrank/contracts/teams'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, request, jsonRequest } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { dashboardQuery } from '../dashboard-live/dashboard-query'
import { JudgeFrame, ReadingState } from '../session/judge-frame'
import { EvaluationForm } from './evaluation'
import './evaluation.css'
import { LoadingPage } from '../../shared/ui/loading'

function EvaluationResource({ session }: { session: CurrentSession }) {
  const { teamId } = useParams<{ teamId: string }>()
  const judgeId = session.user.id
  const path = '/ballots/' + encodeURIComponent(teamId ?? '')
  const ballotKey = ['ballot', judgeId, teamId ?? '']
  const teamsKey = ['judge-teams', judgeId]
  const dashboardOptions = dashboardQuery(judgeId)
  const client = useQueryClient()
  const result = useQuery({
    queryKey: ballotKey,
    queryFn: ({ signal }) => request(path, ballotSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
  const { data: dashboard } = useQuery(dashboardOptions)
  const { data: roster } = useQuery({
    queryKey: teamsKey,
    queryFn: ({ signal }) => request('/judge/teams', judgeTeamsSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })

  if (result.isPending) return <LoadingPage layout="scorecard" label="Loading scorecard" />
  if (!result.data || result.error instanceof ApiError && [401, 403, 404].includes(result.error.status)) {
    return <ReadingState title="Scorecard unavailable" error={result.error} retry={() => void result.refetch()} />
  }

  const { competitionId } = result.data
  const presenter = dashboard?.event.id === competitionId ? dashboard.presenter : null
  const nextOwedTeam = presenter && roster?.competitionId === competitionId
    ? roster.teamSummaries.find(team =>
      team.id !== teamId && team.ballotStatus === 'NOT_STARTED' && team.pitchOrder < presenter.pitchOrder,
    )
    : undefined

  return <EvaluationForm
    key={JSON.stringify([competitionId, judgeId, teamId])}
    data={result.data}
    judgeId={judgeId}
    onStage={presenter?.id === teamId}
    nextOwedTeam={nextOwedTeam}
    submit={async payload => {
      try {
        const response = await request(path + '/submit', ballotSchema, jsonRequest('PUT', payload, session.csrfToken))
        await client.cancelQueries({ queryKey: ballotKey })
        client.setQueryData(ballotKey, response)
        for (const queryKey of [dashboardOptions.queryKey, teamsKey, ['standings', judgeId]]) {
          void client.invalidateQueries({ queryKey })
        }
        return response
      } catch (error) {
        if (error instanceof ApiError && error.status === 409) void result.refetch()
        throw error
      }
    }}
  />
}

export const routes: RouteObject[] = [
  { path: '/judge/evaluate/:teamId', element: <JudgeFrame loading="scorecard" loadingLabel="Loading scorecard">{session => <EvaluationResource session={session} />}</JudgeFrame> },
]
