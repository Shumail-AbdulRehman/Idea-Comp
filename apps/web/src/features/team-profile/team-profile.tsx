import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Mail, Phone } from 'lucide-react'
import type { BusinessModel } from '@pitchrank/contracts/registration'
import { Badge } from '../../shared/ui/badge'
import { Panel } from '../../shared/ui/panel'
import { nameInitials } from '../../shared/ui/utils'
import { PageHead } from '../../shared/ui/page-head'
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
    track?: string
    teamSize?: number | string
    degreeProgram?: string
    semester?: number | string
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

const projectSection = { id: 'team-project', title: 'Project details' }
const teamSection = { id: 'team-members', title: 'Team' }
const projectIndex = [projectSection, teamSection]

function Fact({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === '') return null
  return <div>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
}

function Contact({ value, kind }: { value: string; kind: 'email' | 'phone' }) {
  const Icon = kind === 'email' ? Mail : Phone
  const number = value.replace(/[()\s.-]/g, '')
  const href = kind === 'email'
    ? 'mailto:' + encodeURIComponent(value).replace('%40', '@')
    : /^\+?[0-9]{7,15}$/.test(number) ? 'tel:' + number : undefined
  if (!href) return <small>{value}</small>
  return <a className="pr-team-profile-contact" href={href}><Icon size={15} aria-hidden="true" />{value}</a>
}

function SectionIndex({ sections }: { sections: readonly { id: string; title: string }[] }) {
  const [active, setActive] = useState<string>()
  useEffect(() => {
    const desktop = window.matchMedia?.('(width >= 1120px)')
    let anchorScroll: number | undefined
    const readAnchor = (scrollIntoView = false) => {
      const section = sections.find(({ id }) => '#' + id === window.location.hash)
      if (!section) return false
      if (scrollIntoView) document.getElementById(section.id)?.scrollIntoView?.()
      anchorScroll = window.scrollY
      setActive(section.id)
      return true
    }
    const update = () => {
      if (anchorScroll === window.scrollY) return
      anchorScroll = undefined
      // The desktop roster sits beside the brief and remains in view while reading it.
      const readingOrder = desktop?.matches ? sections.slice(0, -1) : sections
      const atEnd = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const current = atEnd ? readingOrder.at(-1)
        : readingOrder.findLast(({ id }) => {
          const target = document.getElementById(id)
          return target && target.getBoundingClientRect().top <= 128
        })
      setActive(current?.id ?? sections[0]?.id)
    }
    const onHashChange = () => {
      if (readAnchor()) return
      anchorScroll = undefined
      update()
    }
    if (!readAnchor(true)) update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [sections])

  return <nav className="pr-team-profile-nav" aria-label="On this page">
    {sections.map(({ id, title }) => <a key={id} href={'#' + id}
      aria-current={id === (active ?? sections[0]?.id) ? 'location' : undefined}
      onClick={() => setActive(id)}>{title}</a>)}
  </nav>
}

function BusinessBrief({ model, sections, description }: {
  model: BusinessModel
  sections: readonly (typeof businessSections)[number][]
  description?: string
}) {
  return <>
    {description && <p className="pr-team-profile-description">{description}</p>}
    {sections.map(({ id, title, facts }) => <section id={id} tabIndex={-1}
      className="pr-team-profile-section" aria-labelledby={id + '-title'} key={id}>
      <h2 id={id + '-title'}>{title}</h2>
      <dl className="pr-team-profile-business-facts">
        {facts.map(([key, label]) => <Fact key={key} label={label} value={model[key]?.trim()} />)}
      </dl>
    </section>)}
  </>
}

function TeamRoster({ team, showMemberContacts, brief }: { team: ProfileTeam; showMemberContacts: boolean; brief: boolean }) {
  const { registration, teamLead, organization, members } = team
  const leadEmail = showMemberContacts ? registration?.leadEmail : undefined
  const leadPhone = showMemberContacts ? registration?.leadPhone : undefined
  const leadSap = showMemberContacts ? registration?.leadSap : undefined
  const showLead = teamLead || leadEmail || leadPhone || leadSap
  const sourceNotes = showMemberContacts ? team.legacyMemberNotes : undefined
  const education = [registration?.degreeProgram, registration?.semester && 'semester ' + registration.semester].filter(Boolean).join(', ')
  const teamSize = registration?.teamSize

  return <Panel id={teamSection.id} tabIndex={-1} className="pr-team-profile-roster" heading={teamSection.title}
    action={brief && teamSize !== undefined && <small>{teamSize} {Number(teamSize) === 1 ? 'member' : 'members'}</small>}>
    {organization && <p className="pr-team-profile-organization">{organization}</p>}
    {(showLead || members.length > 0) && <ul className="pr-team-profile-members" aria-label="Team roster">
      {showLead && <li>
        {teamLead && <strong>{brief && <span className="pr-team-profile-initials" aria-hidden="true">{nameInitials(teamLead)}</span>}{teamLead}</strong>}
        <small>
          Team lead{education && <> · <span>{education}</span></>}
        </small>
        {leadSap && <small>SAP <span>{leadSap}</span></small>}
        {leadEmail ? <Contact value={leadEmail} kind="email" />
          : showMemberContacts && <Badge tone="warn">Email missing</Badge>}
        {leadPhone && <Contact value={leadPhone} kind="phone" />}
      </li>}
      {members.map((member, index) => <li key={index}>
        <strong>{brief && <span className="pr-team-profile-initials" aria-hidden="true">{nameInitials(member.name)}</span>}{member.name}</strong>
        {showMemberContacts && <>
          {member.sap && <small>SAP <span>{member.sap}</span></small>}
          {member.email ? <Contact value={member.email} kind="email" /> : <Badge tone="warn">Email missing</Badge>}
        </>}
      </li>)}
    </ul>}
    {!showLead && education && <dl className="pr-team-profile-education">
      <Fact label="Degree program" value={registration?.degreeProgram} />
      <Fact label="Semester" value={registration?.semester} />
    </dl>}
    {members.length === 0 && !sourceNotes && <p className="pr-team-profile-roster-note">
      {showLead ? 'No additional team members listed.' : 'Member details haven’t been added yet.'}
    </p>}
    {sourceNotes && <div className="pr-team-profile-notes">
      <h3>Additional team members and contact info</h3>
      <p>{sourceNotes}</p>
    </div>}
  </Panel>
}

export function TeamProfileSummary({ team, showMemberContacts = false, onStage = false, action }: {
  team: ProfileTeam
  showMemberContacts?: boolean
  onStage?: boolean
  action?: ReactNode
}) {
  const { registration, businessModel } = team
  const brief = !showMemberContacts || action !== undefined
  const subtitle = team.project.trim().toLowerCase() !== team.name.trim().toLowerCase() ? team.project : ''
  const context = [subtitle, registration?.track].filter(Boolean).join(' · ')
  const description = team.description?.trim()
  const supplementalDescription = description !== businessModel?.proposedSolution?.trim() ? description : undefined
  const groups = useMemo(() => businessModel
    ? businessSections.filter(({ facts }) => facts.some(([key]) => businessModel[key]?.trim()))
    : [], [businessModel])
  const sections = useMemo(() => groups.length ? [...groups, teamSection] : description ? projectIndex : undefined, [groups, description])

  const cue = <Badge tone={onStage ? 'live' : 'neutral'} dot={onStage} className="pr-team-profile-cue">
    {onStage && 'On stage · '}Pitch {String(team.pitchOrder).padStart(2, '0')}
  </Badge>
  const metadata = (registration || team.registrationEntryId) && <dl className="pr-team-profile-meta">
    <Fact label="Track" value={registration?.track} />
    <Fact label="Team size" value={registration?.teamSize} />
    <Fact label="Entry ID" value={team.registrationEntryId} />
  </dl>

  return <div className="pr-team-profile" data-brief={brief || undefined}>
    {!brief ? <div className="pr-team-profile-organizer-heading">
      {cue}
      <PageHead title={team.name} className="pr-team-profile-page-head" action={action}
        help={(subtitle || metadata) && <div className="pr-team-profile-heading-details">
          {subtitle && <p>{subtitle}</p>}
          {metadata}
        </div>} />
    </div> : <header className="pr-team-profile-heading">
      <div className="pr-team-profile-intro">
        {cue}
        <h1>{team.name}</h1>
        {context && <p>{context}</p>}
      </div>
      {action && <div className="pr-team-profile-action">{action}</div>}
    </header>}

    <div className="pr-team-profile-layout">
      {sections && <>
        <SectionIndex sections={sections} />
        <article className="pr-team-profile-brief">
          {businessModel && groups.length ? <BusinessBrief model={businessModel} sections={groups} description={supplementalDescription} />
            : <section id={projectSection.id} tabIndex={-1} className="pr-team-profile-section" aria-labelledby="team-project-title">
              <h2 id="team-project-title">{projectSection.title}</h2>
              <p className="pr-team-profile-description">{description}</p>
            </section>}
        </article>
      </>}
      <TeamRoster team={team} showMemberContacts={showMemberContacts} brief={brief} />
    </div>
  </div>
}
