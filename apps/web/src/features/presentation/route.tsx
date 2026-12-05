import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import type { EventSummary } from '@pitchrank/contracts/events'
import { presentationSchema } from '@pitchrank/contracts/lifecycle'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'
import { LoadingPage } from '../../shared/ui/loading'
import { Panel } from '../../shared/ui/panel'
import { eventPaths, eventSummaryKey, eventsListKey, organizerEventsPath, useEvents, useOrganizerEvent } from '../organizer-event/event-api'
import { ReadingState } from '../session/judge-frame'
import { OrganizerFrame, OrganizerShell } from './organizer-frame'
import { PresentationPage } from './presentation'
import './presentation.css'

function OrganizerHome() {
  const events = useEvents()
  if (events.isPending) return <LoadingPage withShell layout="control" label="Loading the control room" />
  if (events.isError) return <ReadingState title="Events unavailable" error={events.error} retry={() => void events.refetch()} />
  const current = events.data.find(event => event.isCurrent)
  return <Navigate to={current ? eventPaths(current.id).controlRoom : organizerEventsPath} replace />
}

function ControlRoom({ session }: { session: CurrentSession }) {
  const { event, currentEvent, eventQuery } = useOrganizerEvent()
  if (eventQuery.isPending) return <LoadingPage withShell layout="control" label="Loading the control room" />
  if (!event || eventQuery.error instanceof ApiError && [401, 403, 404].includes(eventQuery.error.status)) {
    return <ReadingState title="Event unavailable" error={eventQuery.error} retry={() => void eventQuery.refetch()} />
  }
  if (event.isCurrent) return <PresentationResource key={event.id} session={session} event={event} />
  return <OrganizerShell event={event} currentEvent={currentEvent}>
    <h1 className="sr-only">Control room</h1>
    <Panel className="pr-control-card pr-control-close" heading={event.name + ' is not the current event.'}>
      {event.status === 'SETUP' && <>
        <p>Make it current from Events to start judging.</p>
        <Button asChild><Link to={organizerEventsPath}>Events</Link></Button>
      </>}
      {event.status === 'COMPLETED' && <Button asChild><Link to={eventPaths(event.id).results}>View Results</Link></Button>}
    </Panel>
  </OrganizerShell>
}

function PresentationResource({ session, event }: { session: CurrentSession; event: EventSummary }) {
  const path = '/organizer/presentation'
  const key = ['presentation', session.user.id, event.id]
  const client = useQueryClient()
  const data = useQuery({
    queryKey: key,
    queryFn: async ({ signal }) => {
      const view = await request(path, presentationSchema, { signal })
      if (view.competitionId !== event.id) {
        throw new ApiError(409, 'EVENT_NOT_CURRENT', event.name + ' is not the current event.')
      }
      return view
    },
    retry: false,
    ...eventRefresh,
  })
  if (data.isPending) return <LoadingPage withShell layout="control" label="Loading the control room" />
  if (!data.data || data.error instanceof ApiError && [401, 403, 409].includes(data.error.status)) {
    return <ReadingState title="Presentation unavailable" error={data.error} retry={() => void data.refetch()} />
  }
  return <OrganizerShell event={{ ...event, status: data.data.status }} logoUrl={data.data.logoUrl}>
    <PresentationPage view={data.data} send={async ({ type, command }) => {
      const updated = await request(path + '/' + type, presentationSchema, jsonRequest(type === 'presenter' ? 'PATCH' : 'POST', command, session.csrfToken))
      if (updated.competitionId !== event.id) {
        throw new ApiError(409, 'EVENT_NOT_CURRENT', event.name + ' is not the current event.')
      }
      await client.cancelQueries({ queryKey: key })
      client.setQueryData(key, updated)
      if (type === 'lifecycle') {
        void client.invalidateQueries({ queryKey: eventSummaryKey(event.id) })
        void client.invalidateQueries({ queryKey: eventsListKey })
      }
      return updated
    }} />
  </OrganizerShell>
}

export const routes: RouteObject[] = [
  { path: '/organizer', element: <OrganizerFrame loadingLabel="Loading the control room">{() => <OrganizerHome />}</OrganizerFrame> },
  { path: organizerEventsPath + '/:eventId', element: <OrganizerFrame loadingLabel="Loading the control room">{session => <ControlRoom session={session} />}</OrganizerFrame> },
]
