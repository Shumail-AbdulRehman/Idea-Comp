import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { RouteObject } from 'react-router-dom'
import { presentationSchema } from '@pitchrank/contracts/lifecycle'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { ReadingState } from '../session/judge-frame'
import { OrganizerFrame, OrganizerShell } from './organizer-frame'
import { PresentationPage } from './presentation'
import './presentation.css'
import { LoadingPage } from '../../shared/ui/loading'

function PresentationResource({ session }: { session: CurrentSession }) {
  const path = '/organizer/presentation'
  const key = ['presentation', session.user.id]
  const client = useQueryClient()
  const data = useQuery({ queryKey: key, queryFn: ({ signal }) => request(path, presentationSchema, { signal }), retry: false, ...eventRefresh })
  if (data.isPending) return <LoadingPage layout="control" label="Loading the control room" />
  if (!data.data || data.error instanceof ApiError && [401, 403].includes(data.error.status)) return <ReadingState title="Presentation unavailable" error={data.error} retry={() => void data.refetch()} />
  return <OrganizerShell event={data.data.name} logoUrl={data.data.logoUrl} status={data.data.status}>
    <PresentationPage view={data.data} send={async ({ type, command }) => {
      const updated = await request(path + '/' + type, presentationSchema, jsonRequest(type === 'presenter' ? 'PATCH' : 'POST', command, session.csrfToken))
      await client.cancelQueries({ queryKey: key })
      client.setQueryData(key, updated)
      return updated
    }} />
  </OrganizerShell>
}

export const routes: RouteObject[] = [{ path: '/organizer', element: <OrganizerFrame loading="control" loadingLabel="Loading the control room">{session => <PresentationResource session={session} />}</OrganizerFrame> }]
