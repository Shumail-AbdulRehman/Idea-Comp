import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useSearchParams } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { z } from 'zod'
import { csvPreviewSchema, setupSchema } from '@pitchrank/contracts/configuration'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, request, jsonRequest } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { LoadingPage } from '../../shared/ui/loading'
import { eventPaths, eventSummaryKey, eventsListKey, organizerEventsPath, useEvents, useOrganizerEvent } from '../organizer-event/event-api'
import { OrganizerFrame, OrganizerShell, PastEventTabs } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { OrganizerRosterPage } from './setup'
import type { RosterSection } from './setup'
import './setup.css'

function RosterResource({ session, section }: { session: CurrentSession; section: RosterSection }) {
  const [params] = useSearchParams()
  const { eventId, event, currentEvent, eventQuery } = useOrganizerEvent()
  const title = section === 'teams' ? 'Team roster' : 'Judge assignments'
  const path = '/organizer/setup/' + encodeURIComponent(eventId ?? '')
  const key = ['setup', session.user.id, eventId]
  const client = useQueryClient()
  const resource = useQuery({
    queryKey: key,
    queryFn: eventId ? ({ signal }) => request(path, setupSchema, { signal }) : skipToken,
    retry: false,
    ...eventRefresh,
  })
  if (eventQuery.isPending || resource.isPending) return <LoadingPage withShell layout="roster" label={'Loading ' + title.toLowerCase()} />
  if (!event || eventQuery.error instanceof ApiError && [401, 403, 404].includes(eventQuery.error.status)) {
    return <ReadingState title="Event unavailable" error={eventQuery.error} retry={() => void eventQuery.refetch()} />
  }
  if (!resource.data || resource.error instanceof ApiError && [401, 403, 404].includes(resource.error.status)) {
    return <ReadingState title={title + ' unavailable'} error={resource.error} retry={() => void resource.refetch()} />
  }
  const displayedEvent = { ...event, status: resource.data.competition.status }
  return <OrganizerShell event={displayedEvent} currentEvent={currentEvent} logoUrl={resource.data.competition.logoUrl}>
    <PastEventTabs event={displayedEvent} />
    <OrganizerRosterPage key={event.id + ':' + section} data={resource.data} section={section} teamId={params.get('team') ?? undefined}
      update={async (suffix, method, data) => {
        const next = await request(path + suffix, setupSchema, jsonRequest(method, data, session.csrfToken))
        await client.cancelQueries({ queryKey: key })
        client.setQueryData(key, next)
        void client.invalidateQueries({ queryKey: key })
        void client.invalidateQueries({ queryKey: eventSummaryKey(event.id) })
        void client.invalidateQueries({ queryKey: eventsListKey })
        void client.invalidateQueries({ queryKey: ['presentation', session.user.id, event.id] })
      }}
      preview={csv => request(path + '/csv/preview', csvPreviewSchema, jsonRequest('POST', { csv }, session.csrfToken))} />
  </OrganizerShell>
}

function LegacyRosterRedirect({ section }: { section?: RosterSection }) {
  const [params] = useSearchParams()
  const events = useEvents()
  if (events.isPending) return <LoadingPage withShell layout="roster" label="Loading the current event" />
  if (events.isError) return <ReadingState title="Events unavailable" error={events.error} retry={() => void events.refetch()} />
  const current = events.data.find(event => event.isCurrent)
  if (!current) return <Navigate replace to={organizerEventsPath} />
  const targetSection = section ?? (params.get('section') === 'judges' ? 'judges' : 'teams')
  const team = z.uuid().safeParse(params.get('team'))
  const path = eventPaths(current.id)[targetSection]
  return <Navigate replace to={targetSection === 'teams' && team.success ? path + '?team=' + encodeURIComponent(team.data) : path} />
}

export const routes: RouteObject[] = [
  ...(['teams', 'judges'] as const).flatMap(section => [
    {
      path: organizerEventsPath + '/:eventId/' + section,
      element: <OrganizerFrame loading="roster" loadingLabel={'Loading ' + section}>
        {session => <RosterResource session={session} section={section} />}
      </OrganizerFrame>,
    },
    {
      path: '/organizer/' + section,
      element: <OrganizerFrame loading="roster" loadingLabel={'Loading ' + section}>
        {() => <LegacyRosterRedirect section={section} />}
      </OrganizerFrame>,
    },
  ]),
  {
    path: '/organizer/setup',
    element: <OrganizerFrame loading="roster" loadingLabel="Loading event setup">
      {() => <LegacyRosterRedirect />}
    </OrganizerFrame>,
  },
]
