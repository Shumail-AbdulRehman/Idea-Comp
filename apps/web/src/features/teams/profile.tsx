import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { teamDetailsSchema } from '@pitchrank/contracts/teams'
import { ApiError, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'
import { ReadingState } from '../session/judge-frame'
import { TeamProfileSummary } from '../team-profile/team-profile'

export function TeamProfileResource({ userId }: { userId: string }) {
  const { teamId } = useParams<{ teamId: string }>()
  const teamPath = encodeURIComponent(teamId ?? '')
  const profile = useQuery({
    queryKey: ['judge-team-profile', userId, teamId],
    queryFn: ({ signal }) => request('/judge/teams/' + teamPath, teamDetailsSchema, { signal }),
    retry: false,
    ...eventRefresh,
  })
  const accessError = profile.error instanceof ApiError && [401, 403, 404].includes(profile.error.status)
  const team = accessError ? undefined : profile.data

  return <>
    <nav aria-label="Team profile navigation" className="pr-profile-actions">
      <Link className="pr-text-link" to="/judge/teams"><ArrowLeft size={16} aria-hidden="true" /> All teams</Link>
    </nav>
    {team ? <TeamProfileSummary team={team} showMemberContacts
      action={<Button asChild variant="stage"><Link to={'/judge/evaluate/' + teamPath}>Open evaluation<ArrowRight size={16} aria-hidden="true" /></Link></Button>} /> :
      <ReadingState title={profile.isPending ? 'Loading team profile' : 'Team profile unavailable'}
        error={profile.error} retry={profile.isError ? () => void profile.refetch() : undefined} />}
  </>
}
