import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { presentationSchema } from '@pitchrank/contracts/lifecycle'
import { resultsSchema } from '@pitchrank/contracts/results'
import type { EventSummary } from '@pitchrank/contracts/events'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { Navigate, useNavigate, type RouteObject } from 'react-router-dom'
import { ApiError, jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { PageState } from '../../shared/ui/page-state'
import { eventPaths, eventSummaryKey, eventsListKey, organizerEventsPath, useEvents, useOrganizerEvent } from '../organizer-event/event-api'
import { OrganizerFrame } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { FinalResults, ResultsWaiting } from './results'

function CurrentResults() {
  const events = useEvents()
  return <PageState query={events} page="results" label="Loading results" errorTitle="Events unavailable">
    {data => {
      const current = data.find(event => event.isCurrent)
      return <Navigate to={current ? eventPaths(current.id).results : organizerEventsPath} replace />
    }}
  </PageState>
}

function ResultsResource({ session }: { session: CurrentSession }) {
  const { eventId, cachedEvent, eventQuery } = useOrganizerEvent()
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  const client = useQueryClient()
  const key = ['results', session.user.id, eventId]
  const presentationKey = ['presentation', session.user.id, eventId]
  const results = useQuery({
    queryKey: key,
    queryFn: eventId ? ({ signal }) => request(`/results/${encodeURIComponent(eventId)}`, resultsSchema, { signal }) : skipToken,
    enabled: cachedEvent?.status !== 'SETUP',
    retry: false, ...eventRefresh,
  })
  const presentation = useQuery({
    queryKey: presentationKey,
    queryFn: async ({ signal }) => {
      const view = await request('/organizer/presentation', presentationSchema, { signal })
      if (view.competitionId !== eventId) throw new ApiError(409, 'EVENT_NOT_CURRENT', 'This event is not current.')
      return view
    },
    enabled: results.data?.status === 'JUDGING' && cachedEvent?.isCurrent === true,
    retry: false, ...eventRefresh,
  })
  const reopen = useMutation({
    mutationFn: async (event: EventSummary) => {
      const view = await request('/organizer/presentation/lifecycle', presentationSchema,
        jsonRequest('POST', { action: 'reopen' }, session.csrfToken))
      if (view.competitionId !== event.id) throw new ApiError(409, 'EVENT_NOT_CURRENT', 'This event is not current.')
      return view
    },
    onSuccess: async (view, event) => {
      const summaryKey = eventSummaryKey(event.id)
      await Promise.all([
        client.cancelQueries({ queryKey: summaryKey }),
        client.cancelQueries({ queryKey: eventsListKey }),
        client.cancelQueries({ queryKey: presentationKey }),
        client.cancelQueries({ queryKey: key }),
      ])
      const updated = { ...event, status: view.status, completedAt: null, winnerTeamName: null }
      client.setQueryData(summaryKey, updated)
      client.setQueryData<EventSummary[]>(eventsListKey, previous => previous?.map(item => item.id === event.id ? updated : item))
      client.setQueryData(presentationKey, view)
      client.setQueryData<typeof results.data>(key, previous => previous && {
        ...previous, status: 'JUDGING', final: false, waiting: [],
      })
      void client.invalidateQueries({ queryKey: key })
      void client.invalidateQueries({ queryKey: summaryKey })
      void client.invalidateQueries({ queryKey: eventsListKey })
      setConfirm(false)
      void navigate(eventPaths(event.id).controlRoom)
    },
  })
  if (eventQuery.error instanceof ApiError && [401, 403, 404].includes(eventQuery.error.status)) {
    return <ReadingState title="Event unavailable" error={eventQuery.error} retry={() => void eventQuery.refetch()} />
  }
  if (cachedEvent?.status === 'SETUP' || eventId && results.error instanceof ApiError && results.error.code === 'RESULTS_NOT_READY') {
    return <ResultsWaiting setup={eventPaths(eventId ?? '').controlRoom} />
  }
  const canReopen = cachedEvent?.status === 'COMPLETED' && cachedEvent.isCurrent
  const stage = presentation.data?.teams.findIndex(team => team.id === presentation.data?.currentTeamId) ?? -1
  const remaining = presentation.data ? new Set(presentation.data.teams.slice(Math.max(0, stage)).map(team => team.id)) : undefined
  return <PageState query={results} page="results" label="Loading results" errorTitle="Results unavailable">
    {data => <>
      <FinalResults results={data} remainingPitchIds={remaining} onReopen={canReopen ? () => { reopen.reset(); setConfirm(true) } : undefined} />
      {confirm && cachedEvent && <Dialog title="Reopen judging" pending={reopen.isPending} onClose={() => setConfirm(false)}
        actions={<>
          <Button type="button" variant="secondary" size="large" disabled={reopen.isPending} onClick={() => setConfirm(false)}>Cancel</Button>
          <Button type="button" size="large" disabled={!canReopen || reopen.isPending} onClick={() => reopen.mutate(cachedEvent)}>
            {reopen.isPending ? 'Reopening…' : 'Reopen judging'}
          </Button>
        </>}>
        <p>Presentation controls will be available again. Submitted evaluations stay final.</p>
        {!canReopen && <p>The event must still be current to reopen judging.</p>}
        {reopen.error && <p role="alert" className="pr-error">{reopen.error.message}</p>}
      </Dialog>}
    </>}
  </PageState>
}

export const routes: RouteObject[] = [
  {
    path: '/organizer/results',
    element: <OrganizerFrame loading="results" loadingLabel="Loading results">{() => <CurrentResults />}</OrganizerFrame>,
  },
  {
    path: `${organizerEventsPath}/:eventId/results`,
    element: <OrganizerFrame loading="results" loadingLabel="Loading results">{session => <ResultsResource session={session} />}</OrganizerFrame>,
  },
]
