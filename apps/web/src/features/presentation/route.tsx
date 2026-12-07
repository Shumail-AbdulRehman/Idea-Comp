import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import type { EventSummary } from '@pitchrank/contracts/events'
import { presentationSchema, type Presentation, type LifecycleCommand, type PresenterCommand } from '@pitchrank/contracts/lifecycle'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { PageState } from '../../shared/ui/page-state'
import { SetupChecklist } from '../event-setup/setup-checklist'
import { eventPaths, eventSummaryKey, eventsListKey, organizerEventsPath, useEvents, useOrganizerEvent } from '../organizer-event/event-api'
import { OrganizerFrame } from './organizer-frame'
import { PresentationPage } from './presentation'
import './presentation.css'

type PresentationWrite = { type: 'presenter'; command: PresenterCommand } | { type: 'lifecycle'; command: LifecycleCommand }
const path = '/organizer/presentation'
const presentationKey = (session: CurrentSession, event: EventSummary) => ['presentation', session.user.id, event.id]

function OrganizerHome() {
  const events = useEvents()
  return <PageState query={events} page="events" label="Loading events" errorTitle="Events unavailable">
    {data => {
      const current = data.find(event => event.isCurrent)
      return <Navigate to={current ? eventPaths(current.id).controlRoom : organizerEventsPath} replace />
    }}
  </PageState>
}

function EventRoot({ session }: { session: CurrentSession }) {
  const client = useQueryClient()
  const { eventQuery, eventsQuery, cachedEvent } = useOrganizerEvent()
  return <PageState query={eventQuery} page={cachedEvent?.status === 'SETUP' ? 'setup' : 'control'}
    label={cachedEvent?.status === 'SETUP' ? 'Loading setup' : 'Loading the control room'} errorTitle="Event unavailable">
    {event => {
      if (event.status === 'COMPLETED') return <Navigate to={eventPaths(event.id).results} replace />
      if (event.status === 'SETUP') return <SetupChecklist key={event.id} event={event} events={eventsQuery.data}
        userId={session.user.id} csrfToken={session.csrfToken} onStart={() => send(event, { type: 'lifecycle', command: { action: 'start' } })} />
      if (event.isCurrent) return <PresentationResource key={event.id} session={session} event={event} send={change => send(event, change)} />
      return <Navigate to={eventPaths(event.id).teams} replace />
    }}
  </PageState>

  async function send(event: EventSummary, { type, command }: PresentationWrite): Promise<Presentation> {
    const updated = await request(path + '/' + type, presentationSchema,
      jsonRequest(type === 'presenter' ? 'PATCH' : 'POST', command, session.csrfToken))
    if (updated.competitionId !== event.id) {
      throw new ApiError(409, 'EVENT_NOT_CURRENT', event.name + ' is not the current event.')
    }
    const key = presentationKey(session, event)
    await client.cancelQueries({ queryKey: key })
    client.setQueryData(key, updated)
    if (type === 'lifecycle') {
      await Promise.all([
        client.cancelQueries({ queryKey: eventSummaryKey(event.id) }),
        client.cancelQueries({ queryKey: eventsListKey }),
      ])
      client.setQueryData<EventSummary>(eventSummaryKey(event.id), previous => ({ ...(previous ?? event), status: updated.status }))
      client.setQueryData<EventSummary[]>(eventsListKey, previous => previous?.map(item =>
        item.id === event.id ? { ...item, status: updated.status } : item))
      void client.invalidateQueries({ queryKey: eventSummaryKey(event.id) })
      void client.invalidateQueries({ queryKey: eventsListKey })
    }
    return updated
  }
}

function PresentationResource({ session, event, send }: {
  session: CurrentSession
  event: EventSummary
  send: (change: PresentationWrite) => Promise<Presentation>
}) {
  const key = presentationKey(session, event)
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
  return <PageState query={data} page="control" label="Loading the control room" errorTitle="Presentation unavailable">
    {view => <PresentationPage view={view} send={send} />}
  </PageState>
}

export const routes: RouteObject[] = [
  { path: '/organizer', element: <OrganizerFrame loadingLabel="Loading the control room">{() => <OrganizerHome />}</OrganizerFrame> },
  { path: organizerEventsPath + '/:eventId', element: <OrganizerFrame loadingLabel="Loading the control room">{session => <EventRoot session={session} />}</OrganizerFrame> },
]
