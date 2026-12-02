// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { businessModelFields } from '@pitchrank/contracts/registration'
import type { Setup } from '@pitchrank/contracts/configuration'
import { OrganizerRosterPage, RosterImport } from './setup'
import type { Update } from './setup'

beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) { this.removeAttribute('open') } },
  })
})

afterEach(cleanup)

it('previews invalid CSV and blocks replacement', async () => {
  const update = vi.fn(async () => {})
  render(<RosterImport update={update} preview={async () => ({ rows: [], errors: [{ row: 3, message: 'Duplicate pitch number' }] })} />)
  fireEvent.click(screen.getByText('Import team roster from CSV'))
  fireEvent.change(screen.getByLabelText('CSV content'), { target: { value: 'name,project,pitchOrder\nA,B,1' } })
  fireEvent.click(screen.getByRole('button', { name: 'Preview roster' }))
  expect(await screen.findByText(/Duplicate pitch number/)).toBeDefined()
  expect(screen.queryByRole('button', { name: 'Replace roster' })).toBeNull()
  expect(update).not.toHaveBeenCalled()
})

const sampleTeam = {
  id: 'team-cove', name: 'Team Cove', project: 'Tidal storage', pitchOrder: 1,
  description: 'A compact storage system for tidal energy.', teamLead: 'Kai Noor', organization: 'Coast Lab', active: true,
  members: [
    { name: 'Kai Noor', sap: '000124', email: 'kai@example.org' },
    { name: 'Riley Chen', sap: null, email: null },
  ],
}

const sampleJudge = { id: 'judge-cove', displayName: 'Alex Rivera', loginId: 'PR-0123456789AB', seat: 1, active: true }

function renderSetup(section: 'teams' | 'judges', { teamId, judging = false, team = sampleTeam, teams }: {
  teamId?: string
  judging?: boolean
  team?: Setup['teams'][number]
  teams?: Setup['teams']
} = {}) {
  const update = vi.fn<Update>(async () => {})
  render(<MemoryRouter><OrganizerRosterPage section={section} teamId={teamId} update={update}
    preview={async () => ({ rows: [], errors: [] })} data={{
      competition: { id: 'event', name: 'RIXON 26', slug: 'rixon-26', status: judging ? 'JUDGING' : 'SETUP', logoUrl: null },
      teams: teams ?? [team], judges: [sampleJudge], rubric: [],
    }} /></MemoryRouter>)
  return update
}

it('finds organizer teams by name, entry ID, or track and recovers from an empty search', () => {
  const mountainTeam: Setup['teams'][number] = {
    ...sampleTeam, id: 'team-ridge', name: 'Team Ridge', project: 'Water monitoring', pitchOrder: 2, registrationEntryId: '028',
    registration: {
      track: 'Hardware', teamSize: 3, degreeProgram: 'Engineering', semester: '6',
      leadSap: '000124', leadEmail: 'kai@example.org', leadPhone: '+923001234567',
    },
  }
  renderSetup('teams', { teams: [sampleTeam, mountainTeam] })
  const search = screen.getByRole('searchbox', { name: 'Search teams' })
  const cove = within(screen.getByRole('article', { name: 'Team Cove' }))
  fireEvent.click(cove.getByText('Edit team details'))
  const editedTitle = cove.getByLabelText<HTMLInputElement>('Project title')
  fireEvent.change(editedTitle, { target: { value: 'An unsaved title' } })
  for (const query of ['ridge', 'entry 028', 'HARDWARE']) {
    fireEvent.change(search, { target: { value: query } })
    expect(screen.getByRole('article', { name: 'Team Ridge' })).toBeDefined()
    expect(screen.queryByRole('article', { name: 'Team Cove' })).toBeNull()
    expect(screen.getByText('Showing 1 of 2 teams')).toBeDefined()
  }
  fireEvent.change(search, { target: { value: 'missing' } })
  expect(screen.getByRole('heading', { name: 'No matching teams' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(document.activeElement).toBe(search)
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(editedTitle.value).toBe('An unsaved title')
})

it('collects required registration, business model, and complete team member records', async () => {
  const update = renderSetup('teams')
  fireEvent.click(screen.getByText('Add a team'))
  const form = within(screen.getByRole('form', { name: 'New team' }))
  fireEvent.change(form.getByLabelText('Project title'), { target: { value: 'Orbit map' } })
  for (const [label, value] of [
    ['Entry ID', '22'], ['Selected track', 'Software'], ['Team size', '3'], ['Team lead', 'Ada Gray'],
    ['SAP ID / Reg No.', '00100'], ['Lead email address', 'ada@example.org'], ['WhatsApp / Phone', '+923001234567'],
    ['Degree program', 'Software Engineering'], ['Semester', '6'],
  ] as const) {
    const field = form.getByLabelText(label)
    expect(field.hasAttribute('required')).toBe(true)
    fireEvent.change(field, { target: { value } })
  }
  expect(form.queryByLabelText(/registration timestamp/i)).toBeNull()
  for (const [, label] of businessModelFields) {
    const field = form.getByLabelText(label)
    expect(field.hasAttribute('required')).toBe(true)
    fireEvent.change(field, { target: { value: 'An example response.' } })
  }

  for (const [index, name, sap, email] of [
    [1, 'Mira Ortiz', '00123', 'mira@example.org'],
    [2, 'Luca Singh', '00456', 'luca@example.org'],
  ] as const) {
    fireEvent.click(form.getByRole('button', { name: 'Add member' }))
    const row = within(form.getByRole('group', { name: 'Member ' + index }))
    expect(document.activeElement).toBe(row.getByLabelText('Name'))
    for (const field of ['Name', 'SAP ID', 'Email address']) expect(row.getByLabelText(field).hasAttribute('required')).toBe(true)
    fireEvent.change(row.getByLabelText('Name'), { target: { value: name } })
    fireEvent.change(row.getByLabelText('SAP ID'), { target: { value: sap } })
    fireEvent.change(row.getByLabelText('Email address'), { target: { value: email } })
  }
  fireEvent.click(form.getByRole('button', { name: /^Add team$/ }))
  await screen.findByRole('status')
  expect(update).toHaveBeenCalledWith('/teams', 'POST', expect.objectContaining({
    name: 'Orbit map', project: 'Orbit map', pitchOrder: 2, teamLead: 'Ada Gray', registrationEntryId: '22',
    registration: {
      track: 'Software', teamSize: 3, leadSap: '00100', leadEmail: 'ada@example.org', leadPhone: '+923001234567',
      degreeProgram: 'Software Engineering', semester: '6',
    },
    businessModel: Object.fromEntries(businessModelFields.map(([key]) => [key, 'An example response.'])), members: [
      { name: 'Mira Ortiz', sap: '00123', email: 'mira@example.org' },
      { name: 'Luca Singh', sap: '00456', email: 'luca@example.org' },
    ],
  }))
})

it('connects required field errors and leaves incomplete teams unsaved', async () => {
  const update = renderSetup('teams')
  fireEvent.click(screen.getByText('Add a team'))
  const form = within(screen.getByRole('form', { name: 'New team' }))
  fireEvent.click(form.getByRole('button', { name: 'Add team' }))
  expect(form.getByRole('alert').textContent).toContain('Review the highlighted fields.')
  const field = form.getByLabelText('Entry ID')
  const feedback = document.getElementById(field.getAttribute('aria-describedby') ?? '')
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect(feedback?.textContent).toBe('Complete this field.')
  expect(update).not.toHaveBeenCalled()
})

it('opens the organizer team profile with member contact details', () => {
  renderSetup('teams', { teamId: sampleTeam.id })
  expect(screen.getByRole('heading', { name: 'Team Cove' })).toBeDefined()
  expect(screen.getByText('Tidal storage')).toBeDefined()
  expect(screen.getByText('000124')).toBeDefined()
  expect(screen.getByText('kai@example.org')).toBeDefined()
  expect(screen.getByText('Riley Chen')).toBeDefined()
  expect(screen.getByRole('link', { name: 'Back to team roster' }).getAttribute('href')).toBe('/organizer/teams')
})

it('saves team details without requiring a legacy member to be re-entered', async () => {
  const update = renderSetup('teams')
  fireEvent.click(screen.getByText('Edit team details'))
  const card = within(screen.getByRole('article', { name: 'Team Cove' }))
  fireEvent.change(card.getByLabelText('Project title'), { target: { value: 'Updated project title' } })
  fireEvent.click(card.getByRole('button', { name: 'Save team details' }))
  await screen.findByRole('status')
  expect(update).toHaveBeenCalledExactlyOnceWith('/teams/team-cove', 'PATCH', expect.objectContaining({ project: 'Updated project title' }))
  expect(update.mock.calls[0]?.[2]).not.toHaveProperty('members')
})

it('flags imported member discrepancies and preserves notes during unrelated registration edits', async () => {
  const update = renderSetup('teams', { team: {
    ...sampleTeam, registrationEntryId: '3', legacyMemberNotes: 'One additional member was listed on the form.',
    registration: {
      track: 'Software', teamSize: 1, degreeProgram: 'Engineering', semester: '6',
      leadSap: '000124', leadEmail: 'kai@example.org', leadPhone: '+923001234567',
    },
  } })
  const card = within(screen.getByRole('article', { name: 'Team Cove' }))
  expect(card.getByText('Member details need review')).toBeDefined()
  fireEvent.click(card.getByText('Edit team details'))
  fireEvent.click(card.getByText('Review imported member notes'))
  expect(card.getByText('One additional member was listed on the form.')).toBeDefined()
  fireEvent.change(card.getByLabelText('Semester'), { target: { value: '7' } })
  fireEvent.click(card.getByRole('button', { name: 'Save team details' }))
  await screen.findByRole('status')
  const payload = update.mock.calls[0]?.[2]
  expect(payload).toMatchObject({ registration: { semester: '7', teamSize: 1 } })
  expect(payload).not.toHaveProperty('members')
  expect(payload).not.toHaveProperty('legacyMemberNotes')
})

it('adds a named judge with a password and displays the generated judge ID', async () => {
  const update = renderSetup('judges')
  fireEvent.click(screen.getByText('Add a judge'))
  expect(screen.getByText('PR-0123456789AB')).toBeDefined()
  const form = within(screen.getByRole('form', { name: 'New judge' }))
  fireEvent.change(form.getByLabelText('Judge name'), { target: { value: 'Daniel Jones' } })
  fireEvent.change(form.getByLabelText(/^Password/), { target: { value: 'fixture-pass-1234' } })
  fireEvent.click(screen.getByRole('button', { name: 'Add judge' }))
  await screen.findByRole('status')
  expect(update).toHaveBeenCalledExactlyOnceWith('/judges', 'POST', { displayName: 'Daniel Jones', password: 'fixture-pass-1234' })
})

it('allows disabling sign-in after judging starts while the assigned judge remains fixed', async () => {
  const update = renderSetup('judges', { judging: true })
  fireEvent.click(screen.getByText('Manage account'))
  expect(screen.queryByRole('button', { name: 'Remove judge' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Disable account' }))
  const confirm = within(await screen.findByRole('dialog', { name: 'Disable account for Alex Rivera?' }))
  expect(confirm.getByText(/submitted evaluations will still count/)).toBeDefined()
  fireEvent.click(confirm.getByRole('button', { name: 'Disable account' }))
  await waitFor(() => expect(update).toHaveBeenCalledExactlyOnceWith('/judges/judge-cove', 'PATCH', { active: false }))
})
