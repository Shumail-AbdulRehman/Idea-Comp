import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { ballotSchema } from '@pitchrank/contracts/ballot'
import { ApiError, request, jsonRequest } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { JudgeFrame, ReadingState } from '../session/judge-frame'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { EvaluationForm } from './evaluation'
import './evaluation.css'

function EvaluationResource({ session }: { session: CurrentSession }) {
  const { teamId } = useParams<{ teamId: string }>()
  const path = '/ballots/' + encodeURIComponent(teamId ?? '')
  const key = ['ballot', session.user.id, teamId ?? '']
  const client = useQueryClient()
  const result = useQuery({ queryKey: key, queryFn: ({ signal }) => request(path, ballotSchema, { signal }), retry: false, ...eventRefresh })
  if (result.isPending) return <ReadingState title="Loading evaluation" />
  if (!result.data || result.error instanceof ApiError && [401, 403, 404].includes(result.error.status)) {
    return <ReadingState title="Evaluation unavailable" error={result.error} retry={() => void result.refetch()} />
  }
  return <EvaluationForm key={teamId} data={result.data} submit={async payload => {
    try {
      const response = await request(path + '/submit', ballotSchema, jsonRequest('PUT', payload, session.csrfToken))
      await client.cancelQueries({ queryKey: key })
      client.setQueryData(key, response)
      for (const resource of ['judge-dashboard', 'judge-teams', 'standings']) {
        void client.invalidateQueries({ queryKey: [resource, session.user.id] })
      }
      return response
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) void result.refetch()
      throw error
    }
  }} />
}

export const routes: RouteObject[] = [
  { path: '/judge/evaluate/:teamId', element: <JudgeFrame>{session => <EvaluationResource session={session} />}</JudgeFrame> },
]
