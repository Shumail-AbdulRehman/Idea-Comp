import type { RouteObject } from 'react-router-dom'
import { LoadingPage } from '../../shared/ui/loading'
import { organizerEventsPath, useEvents } from '../organizer-event/event-api'
import { OrganizerFrame, OrganizerShell } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { EventsPage } from './events'

function EventsResource({ csrfToken }: { csrfToken: string }) {
  const events = useEvents()

  if (events.isPending) return <OrganizerShell><LoadingPage layout="roster" label="Loading events" /></OrganizerShell>
  if (events.isError) {
    return <OrganizerShell>
      <ReadingState title="Could not load events" error={events.error} retry={() => void events.refetch()} />
    </OrganizerShell>
  }

  const currentEvent = events.data.find(event => event.isCurrent)
  return <OrganizerShell>
    <EventsPage events={events.data} currentEvent={currentEvent} csrfToken={csrfToken} />
  </OrganizerShell>
}

export const routes: RouteObject[] = [{
  path: organizerEventsPath,
  element: <OrganizerFrame loading="roster" loadingLabel="Loading events">
    {session => <EventsResource csrfToken={session.csrfToken} />}
  </OrganizerFrame>,
}]
