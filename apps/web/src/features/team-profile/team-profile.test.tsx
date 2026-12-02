// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { TeamProfileSummary } from './team-profile'

afterEach(cleanup)

const team = {
  name: 'Harbor Signal',
  project: 'Harbor Signal',
  pitchOrder: 7,
  registrationEntryId: '007',
  teamLead: 'Example Lead',
  registration: {
    track: 'Software',
    teamSize: 2,
    degreeProgram: 'Computer Science',
    semester: 4,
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
  members: [{ name: 'Example Member', sap: '05678', email: 'member@example.test' }],
  legacyMemberNotes: 'Member details from the registration file.',
}

it('gives judges the complete business briefing and a direct evaluation action', () => {
  render(<TeamProfileSummary team={team} showMemberContacts action={<a href="/judge/evaluate/harbor">Open evaluation</a>} />)
  expect(screen.getAllByText('Harbor Signal')).toHaveLength(1)
  expect(screen.getByText('Software')).toBeDefined()
  expect(screen.getByRole('link', { name: 'Open evaluation' }).getAttribute('href')).toBe('/judge/evaluate/harbor')
  const brief = screen.getByRole('region', { name: 'Business model' })
  for (const value of Object.values(team.businessModel)) expect(within(brief).getByText(value)).toBeDefined()
  const sectionLinks = within(screen.getByRole('navigation', { name: 'On this page' }))
  expect(sectionLinks.getByRole('link', { name: 'Business model' }).getAttribute('href')).toBe('#team-business-model')
  expect(sectionLinks.getByRole('link', { name: 'Team members' }).getAttribute('href')).toBe('#team-members')
  expect(screen.getByText('Example Member')).toBeDefined()
  expect(screen.getByRole('link', { name: 'lead@example.test' }).getAttribute('href')).toBe('mailto:lead@example.test')
  expect(screen.getByText(team.legacyMemberNotes)).toBeDefined()
})

it('shows lead and member contacts and the original registration notes in the full roster', () => {
  render(<TeamProfileSummary team={team} showMemberContacts />)
  const roster = screen.getByRole('region', { name: 'Team members' })
  for (const value of [team.registration.leadSap, team.registration.leadEmail, team.registration.leadPhone, team.members[0]!.email, team.legacyMemberNotes]) {
    expect(within(roster).getByText(value)).toBeDefined()
  }
  expect(within(roster).getByRole('link', { name: team.registration.leadPhone }).getAttribute('href')).toBe('tel:+920000000001')
})
