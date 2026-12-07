import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useSearchParams } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { z } from 'zod'
import { csvPreviewSchema, setupSchema } from '@pitchrank/contracts/configuration'
import { presentationSchema } from '@pitchrank/contracts/lifecycle'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, request, jsonRequest } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { PageState } from '../../shared/ui/page-state'
import { eventPaths, eventSummaryKey, eventsListKey, organizerEventsPath, useEvents, useOrganizerEvent } from '../organizer-event/event-api'
import { OrganizerFrame } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { OrganizerRosterPage } from './setup'
import type { RosterSection } from './setup'
import './setup.css'

function RosterResource({ session, section }: { session: CurrentSession; section: RosterSection }) {
  const [params] = useSearchParams()
  const { eventId, cachedEvent, eventQuery } = useOrganizerEvent()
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
  const presentationKey = ['presentation', session.user.id, eventId]
  const presentation = useQuery({
    queryKey: presentationKey,
    queryFn: async ({ signal }) => {
      const view = await request('/organizer/presentation', presentationSchema, { signal })
      if (view.competitionId !== eventId) throw new ApiError(409, 'EVENT_NOT_CURRENT', 'This event is not current.')
      return view
    },
    enabled: cachedEvent?.status === 'JUDGING' && cachedEvent.isCurrent,
    retry: false, ...eventRefresh,
  })
  const eventDenied = eventQuery.error instanceof ApiError && [401, 403, 404].includes(eventQuery.error.status)
  if (eventDenied) return <ReadingState title="Event unavailable" error={eventQuery.error} retry={() => void eventQuery.refetch()} />
  const rosterDenied = resource.error instanceof ApiError && [401, 403, 404].includes(resource.error.status)
  if (rosterDenied) return <ReadingState title={title + ' unavailable'} error={resource.error} retry={() => void resource.refetch()} />
  return <PageState query={resource} page={section} label={'Loading ' + title.toLowerCase()} errorTitle={title + ' unavailable'}>
    {data => <OrganizerRosterPage key={data.competition.id + ':' + section} data={data} section={section}
      teamId={params.get('team') ?? undefined} presentation={presentation.data}
      update={async (suffix, method, body) => {
        const next = await request(path + suffix, setupSchema, jsonRequest(method, body, session.csrfToken))
        await client.cancelQueries({ queryKey: key })
        client.setQueryData(key, next)
        void client.invalidateQueries({ queryKey: key })
        void client.invalidateQueries({ queryKey: eventSummaryKey(eventId) })
        void client.invalidateQueries({ queryKey: eventsListKey })
        void client.invalidateQueries({ queryKey: presentationKey })
        void client.invalidateQueries({ queryKey: ['presentation-roster', eventId] })
        return next
      }}
      preview={csv => request(path + '/csv/preview', csvPreviewSchema, jsonRequest('POST', { csv }, session.csrfToken))} />}
  </PageState>
}

function LegacyRosterRedirect({ section }: { section?: RosterSection }) {
  const [params] = useSearchParams()
  const events = useEvents()
  return <PageState query={events} page={section ?? 'teams'} label="Loading the current event" errorTitle="Events unavailable">
    {data => {
      const current = data.find(event => event.isCurrent)
      if (!current) return <Navigate replace to={organizerEventsPath} />
      const targetSection = section ?? (params.get('section') === 'judges' ? 'judges' : 'teams')
      const team = z.uuid().safeParse(params.get('team'))
      const path = eventPaths(current.id)[targetSection]
      return <Navigate replace to={targetSection === 'teams' && team.success ? path + '?team=' + encodeURIComponent(team.data) : path} />
    }}
  </PageState>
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
