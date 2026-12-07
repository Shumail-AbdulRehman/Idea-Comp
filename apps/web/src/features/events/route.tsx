import type { RouteObject } from 'react-router-dom'
import { PageState } from '../../shared/ui/page-state'
import { organizerEventsPath, useEvents } from '../organizer-event/event-api'
import { OrganizerFrame } from '../presentation/organizer-frame'
import { EventsPage } from './events'

function EventsResource({ csrfToken }: { csrfToken: string }) {
  const events = useEvents()
  return <PageState query={events} page="events" label="Loading events" errorTitle="Could not load events">
    {data => <EventsPage events={data} currentEvent={data.find(event => event.isCurrent)} csrfToken={csrfToken} />}
  </PageState>
}

export const routes: RouteObject[] = [{
  path: organizerEventsPath,
  element: <OrganizerFrame loading="roster" loadingLabel="Loading events">
    {session => <EventsResource csrfToken={session.csrfToken} />}
  </OrganizerFrame>,
}]
