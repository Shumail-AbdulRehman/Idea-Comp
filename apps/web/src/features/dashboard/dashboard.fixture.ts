import { dashboardSchema } from '@pitchrank/contracts/dashboard'
import { judgeTeamsSchema } from '@pitchrank/contracts/teams'

const competitionId = 'af671bee-a624-44e9-8001-000000000000'

function team(pitchOrder: number, name: string, project: string) {
  return {
    id: 'af671bee-a624-44e9-8002-' + String(pitchOrder).padStart(12, '0'),
    name,
    project,
    pitchOrder,
  }
}

const ortus = team(1, 'Ortus', 'Market access for independent growers')
const kiln = team(2, 'Kiln', 'Production scheduling for small ceramics studios')
const medrel = team(3, 'Medrel', 'Specialist referrals for rural clinics')
const civicDesk = team(4, 'CivicDesk', 'Complaint routing for municipal offices')
const haulr = team(5, 'Haulr', 'Freight load matching for truck owners')
const pocketbook = team(6, 'Pocketbook', 'Bookkeeping for home bakers')
const campusly = team(7, 'Campusly', 'Hostel maintenance requests for universities')

export const fixtureTeams = judgeTeamsSchema.parse({
  competitionId,
  panelSize: 3,
  teamSummaries: [ortus, kiln, medrel, civicDesk, haulr, pocketbook, campusly].map(item => ({
    ...item,
    ballotStatus: item === ortus || item === medrel ? 'SUBMITTED' : 'NOT_STARTED',
    panelSubmitted: item === ortus || item === medrel ? 3 : 0,
  })),
})

export const fixtureDashboard = dashboardSchema.parse({
  viewer: { name: 'Amira Reyes', role: 'JUDGE', seat: 1, panelSize: 3 },
  event: { id: competitionId, name: 'RIXON 26', status: 'JUDGING', criterionCount: 10 },
  progress: { total: 7, submitted: 2, untouched: 5 },
  presenter: { ...civicDesk, ballotStatus: 'NOT_STARTED' },
  upcoming: [haulr, pocketbook, campusly],
  recent: [
    { team: medrel, score: 42, maxScore: 50, submittedAt: '2026-12-02T10:56:00Z' },
    { team: ortus, score: 37, maxScore: 50, submittedAt: '2026-12-02T10:19:00Z' },
  ],
})
