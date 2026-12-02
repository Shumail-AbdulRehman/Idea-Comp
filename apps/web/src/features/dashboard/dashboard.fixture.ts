import { dashboardSchema } from '@pitchrank/contracts'

const venture = (id: string, name: string, project: string, pitchOrder: number) => ({
  id, name: 'Team ' + name, project, pitchOrder,
})
const viewDate = '2026-12-02T'

export const fixtureDashboard = dashboardSchema.parse({
  viewer: { name: 'Amira Reyes', role: 'JUDGE', seat: 1, panelSize: 3 },
  event: { id: 'launchpad', name: 'RIXON 26', status: 'JUDGING', criterionCount: 10 },
  progress: { total: 24, submitted: 8, untouched: 16 },
  presenter: {
    ...venture('nova', 'Nova', 'Intelligent Transportation System', 9),
    ballotStatus: 'NOT_STARTED',
  },
  upcoming: [
    venture('quantum', 'Quantum', 'AI Security Platform', 10),
    venture('innovators', 'Innovators', 'Intelligent Waste Management', 11),
    venture('atlas', 'Atlas', 'Campus Navigation', 12),
  ],
  recent: [
    { team: venture('vision', 'Vision', 'Digital Education Platform', 8), score: 43, maxScore: 50, submittedAt: viewDate + '10:56:00Z' },
    { team: venture('horizon', 'Horizon', 'Smart Energy Monitoring', 7), score: 45, maxScore: 50, submittedAt: viewDate + '10:49:00Z' },
    { team: venture('iris', 'Iris', 'Accessible Wayfinding', 6), score: 40, maxScore: 50, submittedAt: viewDate + '10:42:00Z' },
  ],
})
