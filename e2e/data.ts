import { createHash } from 'node:crypto'
import { rixon26Rubric } from '@pitchrank/contracts/rubric'

const fixtureSlug = process.env.PITCHRANK_E2E_FIXTURE_SLUG
if (!fixtureSlug || !/^browser-test-[a-f0-9]{16}$/.test(fixtureSlug)) throw new Error('Missing isolated Playwright fixture slug.')

function fixtureId(group: number, order: number) {
  const hash = createHash('sha256').update(fixtureSlug + '/' + group + '/' + order).digest('hex')
  return [hash.slice(0, 8), hash.slice(8, 12), '4' + hash.slice(13, 16), '8' + hash.slice(17, 20), hash.slice(20, 32)].join('-')
}

export const event = { id: fixtureId(0, 1), slug: fixtureSlug, name: 'RIXON 26' }
export const nextEvent = { id: fixtureId(0, 2), slug: fixtureSlug + '-next', name: 'RIXON 27', edition: 'Hardware entry' }
export const organizerEventPath = '/organizer/events/' + event.id
export const setupApiPath = '/api/organizer/setup/' + event.id
export const resultsApiPath = '/api/results/' + event.id

export const judges = ['Amira Reyes', 'Noah Chen', 'Leila Hassan'].map((name, index) => {
  const id = fixtureId(1, index + 1)
  const loginId = 'PR-' + id.replaceAll('-', '').slice(0, 12).toUpperCase()
  return { id, loginId, identifier: loginId, email: null, name, role: 'JUDGE', seat: index + 1 }
})
const organizerEmail = 'organizer@' + fixtureSlug + '.test'
export const organizer = {
  id: fixtureId(1, 4), loginId: null, identifier: organizerEmail, email: organizerEmail,
  name: 'Event Organizer', role: 'ORGANIZER',
}
export type Account = Pick<typeof organizer, 'identifier'>

export const sampleRegistration = {
  track: 'Software', teamSize: 3, degreeProgram: 'Computer Science', semester: '6',
  leadSap: '00031415', leadEmail: 'team-lead@example.test', leadPhone: '+15555550126',
}

export const sampleBusinessModel = {
  customerPainPoint: 'Field teams lose time assembling incident reports by hand.',
  targetEndUserProfile: 'Operations staff on distributed maintenance teams.',
  economicBuyer: 'The regional operations manager.',
  beachheadMarketSegment: 'Regional utility operators with fewer than 50 field crews.',
  asIsState: 'Crew leads collect reports in spreadsheets and email threads.',
  proposedSolution: 'A shared reporting workspace combines site notes and status updates.',
  keyMeasurableImprovement: 'Reduce reporting time from 30 minutes to 10 minutes per incident.',
  primaryMonetizationModel: 'Subscription per active field crew.',
  pricingAndValueCapture: 'A monthly plan starts at 40 dollars per crew.',
  coreCapability: 'Offline incident entry with automatic synchronization.',
  competitorsAndAlternatives: 'Spreadsheets and general-purpose task trackers.',
}

const pitches = [
  ['Alpha', 'Smart Agriculture Platform'],
  ['Nexus', 'AI-Powered Healthcare Assistant'],
  ['Nova', 'Intelligent Transportation System'],
  ['Quantum', 'AI Security Platform'],
  ['Atlas', 'Campus Navigation'],
] as const

export const teams = pitches.map(([name, project], index) => ({
  id: fixtureId(2, index + 1),
  name: 'Team ' + name,
  project,
  pitchOrder: index + 1,
  description: name === 'Nova' ? 'Nova helps campus shuttle operators adapt routes to demand.' : null,
  teamLead: name === 'Nova' ? 'Amina Qureshi' : null,
  organization: name === 'Nova' ? 'Northbridge University' : null,
  members: name === 'Nova' ? [
    { name: 'Omar Shah', sap: '0012345', email: 'omar@example.test' },
    { name: 'Sana Noor', sap: '0098765', email: 'sana@example.test' },
  ] : [],
}))

export const criteria = rixon26Rubric.map(([name, description], index) => ({
  id: fixtureId(3, index + 1), name, description, displayOrder: index + 1,
}))
export const presenter = teams[2]!

export const ballots = [[47, 48, 47], [48, 47, 47], [0, 42, 45]].flatMap((row, teamIndex) =>
  row.flatMap((points, judgeIndex) => {
    if (!points) return []
    const base = Math.floor(points / criteria.length)
    return [{
      id: fixtureId(4, teamIndex * 3 + judgeIndex + 1),
      teamId: teams[teamIndex]!.id,
      judgeId: judges[judgeIndex]!.id,
      scores: criteria.map((criterion, index) => ({
        id: criterion.id, points: base + (index < points % criteria.length ? 1 : 0),
      })),
    }]
  }),
)
