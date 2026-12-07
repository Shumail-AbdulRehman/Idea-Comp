import { useParams, type RouteObject } from 'react-router-dom'
import { OrganizerFrame } from '../presentation/organizer-frame'
import { CriteriaPage } from './criteria'

function CriteriaResource({ csrfToken }: { csrfToken: string }) {
  const { eventId } = useParams<'eventId'>()
  return eventId ? <CriteriaPage key={eventId} eventId={eventId} csrfToken={csrfToken} /> : null
}

export const routes: RouteObject[] = [{
  path: '/organizer/events/:eventId/criteria',
  element: <OrganizerFrame loading="roster" loadingLabel="Loading criteria">
    {session => <CriteriaResource csrfToken={session.csrfToken} />}
  </OrganizerFrame>,
}]
