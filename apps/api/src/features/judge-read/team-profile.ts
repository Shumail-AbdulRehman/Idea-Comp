import type { Prisma } from '../../generated/prisma/client.js'
import { teamDetailsSchema, teamProfileSchema } from '@pitchrank/contracts/teams'
import type { TeamDetails, TeamProfile } from '@pitchrank/contracts/teams'
import { HttpError } from '../../app/host.js'

export async function loadTeamDetails(db: Prisma.TransactionClient, competitionId: string, teamId: string): Promise<TeamDetails> {
  const team = await db.team.findFirst({
    where: { id: teamId, competitionId, active: true },
    select: {
      id: true, name: true, project: true, pitchOrder: true, description: true,
      teamLead: true, organization: true, members: true,
      registrationEntryId: true, registration: true, businessModel: true, legacyMemberNotes: true,
    },
  })
  if (!team) throw new HttpError(404, 'TEAM_NOT_FOUND', 'This team is unavailable.')
  return teamDetailsSchema.parse(team)
}

export async function loadTeamProfile(db: Prisma.TransactionClient, competitionId: string, teamId: string): Promise<TeamProfile> {
  const team = await loadTeamDetails(db, competitionId, teamId)
  return teamProfileSchema.parse({ ...team, members: team.members.map(member => member.name) })
}
