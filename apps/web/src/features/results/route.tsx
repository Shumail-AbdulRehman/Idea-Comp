import { useQuery } from '@tanstack/react-query'
import { presentationSchema } from '@pitchrank/contracts/lifecycle'
import { resultsSchema } from '@pitchrank/contracts/results'
import type { RouteObject } from 'react-router-dom'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { OrganizerFrame, OrganizerShell } from '../presentation/organizer-frame'
import { ReadingState } from '../session/judge-frame'
import { FinalResults, ResultsWaiting } from './results'
import { LoadingPage } from '../../shared/ui/loading'

function ResultsResource({ userId }: { userId: string }) {
  const presentation = useQuery({
    queryKey: ['presentation', userId],
    queryFn: ({ signal }) => request('/organizer/presentation', presentationSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
  const results = useQuery({
    queryKey: ['results', userId],
    queryFn: ({ signal }) => request('/results', resultsSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
  const waiting = results.error instanceof ApiError
    && results.error.status === 409 && results.error.code === 'RESULTS_NOT_READY'

  if (results.isPending || presentation.isPending) return <LoadingPage layout="results" label="Loading results" />
  if (waiting && presentation.data) {
    const { name, logoUrl, status } = presentation.data
    return <OrganizerShell event={name} logoUrl={logoUrl} status={status}><ResultsWaiting /></OrganizerShell>
  }
  if (results.isError || !results.data) {
    return <ReadingState title="Results unavailable" error={waiting ? presentation.error : results.error}
      retry={() => void (waiting ? presentation.refetch() : results.refetch())} />
  }
  const final = results.data
  const logoUrl = presentation.data?.competitionId === final.competitionId ? presentation.data.logoUrl : undefined
  return <OrganizerShell event={final.name} logoUrl={logoUrl} status={final.status}><FinalResults results={final} /></OrganizerShell>
}

export const routes: RouteObject[] = [{
  path: '/organizer/results',
  element: <OrganizerFrame loading="results" loadingLabel="Loading results">{session => <ResultsResource userId={session.user.id} />}</OrganizerFrame>,
}]
