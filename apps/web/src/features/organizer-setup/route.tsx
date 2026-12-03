import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Navigate, useSearchParams } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { z } from 'zod'
import { csvPreviewSchema, setupSchema } from '@pitchrank/contracts/configuration'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { ApiError, request, jsonRequest } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { OrganizerFrame, OrganizerShell } from '../presentation/organizer-frame'
import { eventLabels, ReadingState } from '../session/judge-frame'
import { OrganizerRosterPage } from './setup'
import type { RosterSection } from './setup'
import './setup.css'
import { LoadingPage } from '../../shared/ui/loading'

function RosterResource({ session, section }: { session: CurrentSession; section: RosterSection }) {
  const [params] = useSearchParams()
  const title = section === 'teams' ? 'Team roster' : 'Judge assignments'
  const key = ['setup', session.user.id]
  const client = useQueryClient()
  const resource = useQuery({ queryKey: key, queryFn: ({ signal }) => request('/organizer/setup', setupSchema, { signal }), retry: false, ...eventRefresh })
  if (resource.isPending) return <LoadingPage layout="roster" label={'Loading ' + title.toLowerCase()} />
  if (!resource.data || resource.error instanceof ApiError && [401, 403].includes(resource.error.status)) return <ReadingState title={title + ' unavailable'} error={resource.error} retry={() => void resource.refetch()} />
  const { competition } = resource.data
  return <OrganizerShell event={competition.name} logoUrl={competition.logoUrl} state={eventLabels[competition.status]}>
    <OrganizerRosterPage data={resource.data} section={section} teamId={params.get('team') ?? undefined}
      update={async (path, method, data) => {
        const next = await request('/organizer/setup' + path, setupSchema, jsonRequest(method, data, session.csrfToken))
        await client.cancelQueries({ queryKey: key })
        client.setQueryData(key, next)
        void client.invalidateQueries({ queryKey: ['presentation', session.user.id] })
      }}
      preview={csv => request('/organizer/setup/csv/preview', csvPreviewSchema, jsonRequest('POST', { csv }, session.csrfToken))} />
  </OrganizerShell>
}

function LegacySetupRedirect() {
  const [params] = useSearchParams()
  const section = params.get('section')
  if (section === 'judges') return <Navigate replace to="/organizer/judges" />
  const team = z.uuid().safeParse(params.get('team'))
  return <Navigate replace to={section === 'teams' && team.success
    ? '/organizer/teams?team=' + encodeURIComponent(team.data) : '/organizer/teams'} />
}

export const routes: RouteObject[] = [
  { path: '/organizer/teams', element: <OrganizerFrame loading="roster" loadingLabel="Loading teams">{session => <RosterResource session={session} section="teams" />}</OrganizerFrame> },
  { path: '/organizer/judges', element: <OrganizerFrame loading="roster" loadingLabel="Loading judges">{session => <RosterResource session={session} section="judges" />}</OrganizerFrame> },
  { path: '/organizer/setup', element: <LegacySetupRedirect /> },
]
