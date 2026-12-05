import { skipToken, useQuery } from '@tanstack/react-query'
import { presentationSchema } from '@pitchrank/contracts/lifecycle'
import { resultsSchema } from '@pitchrank/contracts/results'
import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { LoadingPage } from '../../shared/ui/loading'
import { eventPaths, organizerEventsPath, useEvents, useOrganizerEvent } from '../organizer-event/event-api'
import { OrganizerFrame, OrganizerShell, PastEventTabs } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { FinalResults, ResultsWaiting } from './results'

function CurrentResults() {
  const events = useEvents()
  if (events.isPending) return <LoadingPage withShell layout="results" label="Loading results" />
  if (events.isError) return <ReadingState title="Events unavailable" error={events.error} retry={() => void events.refetch()} />
  const current = events.data.find(event => event.isCurrent)
  return <Navigate to={current ? eventPaths(current.id).results : organizerEventsPath} replace />
}

function ResultsResource({ userId }: { userId: string }) {
  const { eventId, event, currentEvent, eventQuery } = useOrganizerEvent()
  const results = useQuery({
    queryKey: ['results', userId, eventId],
    queryFn: eventId
      ? ({ signal }) => request(`/results/${encodeURIComponent(eventId)}`, resultsSchema, { signal })
      : skipToken,
    retry: false,
    ...eventRefresh,
  })
  const presentation = useQuery({
    queryKey: ['results-branding', userId, eventId],
    queryFn: event?.isCurrent
      ? ({ signal }) => request('/organizer/presentation', presentationSchema, { signal })
      : skipToken,
    retry: false,
    ...eventRefresh,
  })

  if (eventQuery.isPending || results.isPending) return <LoadingPage withShell layout="results" label="Loading results" />
  if (!event || eventQuery.error instanceof ApiError && [401, 403, 404].includes(eventQuery.error.status)) {
    return <ReadingState title="Event unavailable" error={eventQuery.error} retry={() => void eventQuery.refetch()} />
  }

  const logoUrl = presentation.data?.competitionId === event.id ? presentation.data.logoUrl : undefined
  const waiting = results.error instanceof ApiError
    && results.error.status === 409 && results.error.code === 'RESULTS_NOT_READY'

  return <OrganizerShell event={event} currentEvent={currentEvent} logoUrl={logoUrl}>
    {waiting ? <ResultsWaiting controlRoom={eventPaths(event.id).controlRoom} />
      : results.isError
        ? <ReadingState title="Results unavailable" error={results.error} retry={() => void results.refetch()} />
        : <FinalResults results={results.data} navigation={<PastEventTabs event={event} />} />}
  </OrganizerShell>
}

export const routes: RouteObject[] = [
  {
    path: '/organizer/results',
    element: <OrganizerFrame loading="results" loadingLabel="Loading results">{() => <CurrentResults />}</OrganizerFrame>,
  },
  {
    path: `${organizerEventsPath}/:eventId/results`,
    element: <OrganizerFrame loading="results" loadingLabel="Loading results">{session => <ResultsResource userId={session.user.id} />}</OrganizerFrame>,
  },
]
