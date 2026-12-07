// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { TeamProfileResource } from '../teams/profile'
import { TeamProfileSummary } from './team-profile'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const team = {
  id: 'af671bee-a624-44e9-8001-000000000001',
  name: 'Harbor Signal',
  project: 'Harbor Signal',
  pitchOrder: 7,
  description: null,
  organization: null,
  registrationEntryId: '007',
  teamLead: 'Example Lead',
  registration: {
    track: 'Software',
    teamSize: 2,
    degreeProgram: 'Computer Science',
    semester: '4',
    leadSap: '01234',
    leadEmail: 'lead@example.test',
    leadPhone: '+920000000001',
  },
  businessModel: {
    customerPainPoint: 'Manual vessel scheduling',
    targetEndUserProfile: 'Harbor dispatchers',
    economicBuyer: 'Terminal operator',
    beachheadMarketSegment: 'Regional terminals',
    asIsState: 'Notes and spreadsheets',
    proposedSolution: 'Real-time berth planning',
    keyMeasurableImprovement: '20 minutes saved per vessel',
    primaryMonetizationModel: 'Subscription',
    pricingAndValueCapture: 'Per terminal',
    coreCapability: 'Automated berth allocation',
    competitorsAndAlternatives: 'Spreadsheet templates',
  },
  members: [
    { name: 'Example Member', sap: '05678', email: 'member@example.test' },
    { name: 'Member Without Email', sap: '09123', email: null },
  ],
  legacyMemberNotes: 'Member details from the registration file.',
}

it('shows the complete briefing and links to each section', () => {
  render(<TeamProfileSummary team={team} />)
  expect(screen.getAllByText('Harbor Signal')).toHaveLength(1)
  expect(screen.getByText('Software')).toBeDefined()
  for (const value of Object.values(team.businessModel)) expect(screen.getByText(value)).toBeVisible()
  const sectionIndex = within(screen.getByRole('navigation', { name: 'On this page' }))
  const sections = [
    ['Problem and solution', 'problem-and-solution'],
    ['Customers and market', 'customers-and-market'],
    ['Revenue and competition', 'revenue-and-competition'],
    ['Team', 'team-members'],
  ] as const
  for (const [title, id] of sections) {
    expect(sectionIndex.getByRole('link', { name: title })).toHaveAttribute('href', '#' + id)
    expect(screen.getByRole('region', { name: title })).toHaveAttribute('id', id)
    vi.spyOn(screen.getByRole('region', { name: title }), 'getBoundingClientRect').mockReturnValue(new DOMRect(0,
      id === 'customers-and-market' ? 104 : 200))
  }
  fireEvent.scroll(window)
  expect(sectionIndex.getByRole('link', { name: 'Customers and market' })).toHaveAttribute('aria-current', 'location')
})

it('shows the lead first, with contact links and a warning for a missing email in the authorized roster', () => {
  render(<TeamProfileSummary team={team} showMemberContacts />)
  const roster = within(screen.getByRole('region', { name: 'Team' }))
  const [lead, member, missingEmail] = roster.getAllByRole('listitem')
  expect(within(lead!).getByText(team.teamLead)).toBeVisible()
  expect(within(lead!).getByText(team.registration.leadSap)).toBeVisible()
  expect(within(lead!).getByRole('link', { name: team.registration.leadEmail })).toHaveAttribute('href', 'mailto:lead@example.test')
  expect(within(lead!).getByRole('link', { name: team.registration.leadPhone })).toHaveAttribute('href', 'tel:+920000000001')
  expect(within(member!).getByText('05678')).toBeVisible()
  expect(within(member!).getByRole('link', { name: 'member@example.test' })).toHaveAttribute('href', 'mailto:member@example.test')
  expect(within(missingEmail!).getByText('Email missing')).toHaveClass('pr-badge-warn')
  expect(roster.getByText(team.legacyMemberNotes)).toBeVisible()
})

it('masks contact details and does not infer missing emails when contact access is disabled', () => {
  render(<TeamProfileSummary team={team} />)
  const roster = within(screen.getByRole('region', { name: 'Team' }))
  for (const name of [team.teamLead, ...team.members.map(member => member.name)]) expect(roster.getByText(name)).toBeVisible()
  expect(roster.queryAllByRole('link')).toHaveLength(0)
  for (const value of [team.registration.leadSap, team.registration.leadEmail, team.registration.leadPhone,
    '05678', 'member@example.test', '09123', team.legacyMemberNotes, 'Email missing']) {
    expect(roster.queryByText(value)).toBeNull()
  }
})

it('omits prose headings and links when a section has no registration fields', () => {
  render(<TeamProfileSummary team={{ ...team, businessModel: {
    ...team.businessModel,
    primaryMonetizationModel: '', pricingAndValueCapture: '', competitorsAndAlternatives: '',
  } }} />)
  expect(screen.queryByRole('heading', { name: 'Revenue and competition' })).toBeNull()
  expect(screen.queryByRole('link', { name: 'Revenue and competition' })).toBeNull()
  expect(screen.getByRole('heading', { name: 'Customers and market' })).toBeVisible()
  expect(screen.getByRole('list', { name: 'Team roster' })).toBeVisible()
})

it.each([
  { ballotStatus: 'NOT_STARTED', onStage: true, label: 'Score this team' },
  { ballotStatus: 'NOT_STARTED', onStage: false, label: 'Score this team' },
  { ballotStatus: 'SUBMITTED', onStage: true, label: 'You scored 42 / 50' },
  { ballotStatus: 'SUBMITTED', onStage: false, label: 'You scored 42 / 50' },
])('links to the scorecard for a $ballotStatus ballot (on stage: $onStage)', async ({ ballotStatus, onStage, label }) => {
  const summary = { id: team.id, name: team.name, project: team.project, pitchOrder: team.pitchOrder, ballotStatus }
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    if (url === '/api/judge/teams/' + team.id) return Response.json(team)
    if (url === '/api/judge/teams') return Response.json({
      competitionId: team.id, panelSize: 3, teamSummaries: [{ ...summary, panelSubmitted: 0 }],
    })
    if (url === '/api/judge/dashboard') return Response.json({
      viewer: { name: 'Judge One', role: 'JUDGE', seat: 1, panelSize: 3 },
      event: { id: team.id, name: 'Pitch event', status: 'JUDGING', criterionCount: 10 },
      progress: { total: 1, submitted: 0, untouched: 1 },
      presenter: onStage ? summary : null,
      upcoming: [],
      recent: ballotStatus === 'SUBMITTED' ? [{ team: summary, score: 42, maxScore: 50, submittedAt: '2026-12-07T12:00:00Z' }] : [],
    })
    return new Response(null, { status: 404 })
  }))
  const client = new QueryClient()
  render(<QueryClientProvider client={client}>
    <MemoryRouter initialEntries={['/judge/teams/' + team.id]}>
      <Routes><Route path="/judge/teams/:teamId" element={<TeamProfileResource userId="judge" />} /></Routes>
    </MemoryRouter>
  </QueryClientProvider>)
  const action = await screen.findByRole('link', { name: label })
  expect(action).toHaveAttribute('href', '/judge/evaluate/' + team.id)
  if (ballotStatus === 'SUBMITTED') {
    expect(action.querySelector('.pr-badge-ok')).not.toBeNull()
    expect(screen.queryByRole('link', { name: 'Score this team' })).toBeNull()
  } else {
    expect(action).toHaveClass('pr-button-live')
  }
  expect(screen.getByRole('link', { name: 'Teams' })).toHaveAttribute('href', '/judge/teams')
  expect(screen.getByText(onStage ? 'On stage · Pitch 07' : 'Pitch 07')).toBeVisible()
})
