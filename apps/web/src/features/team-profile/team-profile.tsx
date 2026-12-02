import type { ReactNode } from 'react'
import type { BusinessModel } from '@pitchrank/contracts/registration'
import { Badge } from '../../shared/ui/badge'
import { Panel } from '../../shared/ui/panel'
import './team-profile.css'

interface ProfileMember {
  name: string
  sap?: string | null
  email?: string | null
}

interface ProfileTeam {
  name: string
  project: string
  pitchOrder: number
  description?: string | null
  teamLead?: string | null
  organization?: string | null
  members: readonly ProfileMember[]
  registrationEntryId?: string | null
  registration?: {
    track: string
    teamSize: number | string
    degreeProgram: string
    semester: number | string
    leadSap?: string | null
    leadEmail?: string | null
    leadPhone?: string | null
  } | null
  businessModel?: BusinessModel | null
  legacyMemberNotes?: string | null
}

const businessSections = [
  {
    id: 'problem-and-solution',
    title: 'Problem and solution',
    facts: [
      ['customerPainPoint', 'Customer pain point'],
      ['proposedSolution', 'Proposed solution'],
      ['asIsState', 'Current state'],
      ['keyMeasurableImprovement', 'Measurable improvement'],
      ['coreCapability', 'Core capability'],
    ],
  },
  {
    id: 'customers-and-market',
    title: 'Customers and market',
    facts: [
      ['targetEndUserProfile', 'Target end user'],
      ['economicBuyer', 'Economic buyer'],
      ['beachheadMarketSegment', 'Initial market segment'],
    ],
  },
  {
    id: 'revenue-and-competition',
    title: 'Revenue and competition',
    facts: [
      ['primaryMonetizationModel', 'Monetization model'],
      ['pricingAndValueCapture', 'Pricing and value capture'],
      ['competitorsAndAlternatives', 'Competitors and alternatives'],
    ],
  },
] as const satisfies readonly { id: string; title: string; facts: readonly (readonly [keyof BusinessModel, string])[] }[]

function Fact({ label, value, href, className }: {
  label: string
  value?: string | number | null
  href?: string
  className?: string
}) {
  if (value === undefined || value === null || value === '') return null
  return <div className={className}>
    <dt>{label}</dt>
    <dd>{href ? <a href={href}>{value}</a> : value}</dd>
  </div>
}

function emailHref(email?: string | null) {
  return email ? 'mailto:' + encodeURIComponent(email).replace('%40', '@') : undefined
}

function phoneHref(phone?: string | null) {
  const number = phone?.replace(/[()\s.-]/g, '')
  return number && /^\+?[0-9]{7,15}$/.test(number) ? 'tel:' + number : undefined
}

function BusinessBrief({ model, description }: { model: BusinessModel; description?: string }) {
  return <section id="team-business-model" tabIndex={-1} className="pr-team-profile-brief" aria-labelledby="team-business-title">
    <header className="pr-team-profile-section-heading">
      <h2 id="team-business-title">Business model</h2>
      {description && <p className="pr-team-profile-description">{description}</p>}
    </header>
    {businessSections.map(({ id, title, facts }) => <Panel id={id} tabIndex={-1} className="pr-team-profile-panel"
      aria-labelledby={id + '-title'} key={id}>
      <h3 id={id + '-title'}>{title}</h3>
      <dl className="pr-team-profile-facts pr-team-profile-business-facts">
        {facts.map(([key, label]) => <Fact key={key} label={label} value={model[key]}
          className={key === 'proposedSolution' ? 'pr-team-profile-solution' : undefined} />)}
      </dl>
    </Panel>)}
  </section>
}

function TeamRoster({ team, showMemberContacts }: { team: ProfileTeam; showMemberContacts: boolean }) {
  const { registration, teamLead, organization, members } = team
  const showTeamFacts = registration || organization || teamLead
  const showSourceNotes = showMemberContacts && team.legacyMemberNotes

  return <Panel id="team-members" tabIndex={-1} className="pr-team-profile-panel" aria-labelledby="team-members-title">
    <h2 id="team-members-title">Team members</h2>
    {showTeamFacts && <dl className="pr-team-profile-facts pr-team-profile-registration">
      <Fact label="Team lead" value={teamLead} className="pr-team-profile-lead" />
      <Fact label="Organization" value={organization} />
      <Fact label="Degree program" value={registration?.degreeProgram} />
      <Fact label="Semester" value={registration?.semester} />
      {showMemberContacts && <>
        <Fact label="Lead SAP ID / registration number" value={registration?.leadSap} />
        <Fact label="Lead email" value={registration?.leadEmail} href={emailHref(registration?.leadEmail)} />
        <Fact label="Lead WhatsApp / phone" value={registration?.leadPhone} href={phoneHref(registration?.leadPhone)} />
      </>}
    </dl>}
    {members.length > 0 ? <ul className="pr-team-profile-members" aria-label="Additional team members">
      {members.map((member, index) => <li key={index}>
        <strong>{member.name}</strong>
        {showMemberContacts && (member.sap || member.email) && <dl className="pr-team-profile-facts">
          <Fact label="SAP ID" value={member.sap} />
          <Fact label="Email" value={member.email} href={emailHref(member.email)} />
        </dl>}
      </li>)}
    </ul> : !showSourceNotes && <p>{teamLead ? 'No additional team members listed.' : 'Member details haven’t been added yet.'}</p>}
    {showSourceNotes && <div className="pr-team-profile-notes">
      <h3>Additional team members and contact info</h3>
      <p>{team.legacyMemberNotes}</p>
    </div>}
  </Panel>
}

export function TeamProfileSummary({ team, showMemberContacts = false, action }: {
  team: ProfileTeam
  showMemberContacts?: boolean
  action?: ReactNode
}) {
  const { registration, businessModel } = team
  const subtitle = team.project.trim().toLowerCase() !== team.name.trim().toLowerCase() ? team.project : ''
  const description = team.description?.trim()
  const supplementalDescription = description !== businessModel?.proposedSolution.trim() ? description : undefined

  return <div className="pr-team-profile">
    <header className="pr-team-profile-heading">
      <div className="pr-team-profile-identity">
        <div className="pr-team-profile-intro">
          <Badge tone="stage">Pitch {String(team.pitchOrder).padStart(2, '0')}</Badge>
          <h1 className="pr-title">{team.name}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action && <div className="pr-team-profile-action">{action}</div>}
      </div>
      {(registration || team.registrationEntryId) && <dl className="pr-team-profile-facts pr-team-profile-meta">
        <Fact label="Track" value={registration?.track} />
        <Fact label="Team size" value={registration?.teamSize} />
        <Fact label="Entry ID" value={team.registrationEntryId} />
      </dl>}
    </header>

    {businessModel && <nav className="pr-team-profile-nav" aria-label="On this page">
      <a href="#team-business-model">Business model</a>
      <a href="#customers-and-market">Customers and market</a>
      <a href="#revenue-and-competition">Revenue and competition</a>
      <a href="#team-members">Team members</a>
    </nav>}

    <div className="pr-team-profile-layout">
      {businessModel ? <BusinessBrief model={businessModel} description={supplementalDescription} /> :
        description && <Panel className="pr-team-profile-brief pr-team-profile-panel" aria-labelledby="team-project-title">
          <h2 id="team-project-title">Project details</h2>
          <p className="pr-team-profile-description">{description}</p>
        </Panel>}
      <TeamRoster team={team} showMemberContacts={showMemberContacts} />
    </div>
  </div>
}
