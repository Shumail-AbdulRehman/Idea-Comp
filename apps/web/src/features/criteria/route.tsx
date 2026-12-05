import type { RouteObject } from 'react-router-dom'
import { LoadingPage } from '../../shared/ui/loading'
import { useOrganizerEvent } from '../organizer-event/event-api'
import { OrganizerFrame, OrganizerShell, PastEventTabs } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { CriteriaPage } from './criteria'

function CriteriaResource({ csrfToken }: { csrfToken: string }) {
  const { event, currentEvent, eventQuery } = useOrganizerEvent()

  return <OrganizerShell event={event} currentEvent={currentEvent}>
    {eventQuery.isPending ? <LoadingPage layout="roster" label="Loading event" />
      : event ? <>
        <PastEventTabs event={event} />
        <CriteriaPage key={event.id} eventId={event.id} csrfToken={csrfToken} />
      </> : <ReadingState title="Could not load event" error={eventQuery.error} retry={() => void eventQuery.refetch()} />}
  </OrganizerShell>
}

export const routes: RouteObject[] = [{
  path: '/organizer/events/:eventId/criteria',
  element: <OrganizerFrame loading="roster" loadingLabel="Loading criteria">
    {session => <CriteriaResource csrfToken={session.csrfToken} />}
  </OrganizerFrame>,
}]
