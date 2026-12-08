// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { businessModelFields } from '@pitchrank/contracts/registration'
import type { Setup } from '@pitchrank/contracts/configuration'
import { routes } from './route'
import { OrganizerRosterPage, RosterImport } from './setup'
import type { Update } from './setup'

beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value(this: HTMLDialogElement) { this.setAttribute('open', '') } },
    close: { configurable: true, value(this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    } },
  })
})

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('flags an unknown track in the CSV preview and blocks replacement', async () => {
  const update = vi.fn(async () => {})
  render(<RosterImport update={update} preview={async () => ({
    rows: [], errors: [{ row: 2, message: '“Hardware” is not a track for this event.' }],
  })} />)
  fireEvent.click(screen.getByRole('button', { name: 'Import CSV' }))
  fireEvent.change(screen.getByLabelText('CSV content'), { target: { value: 'name,project,pitchOrder,track\nA,B,1,Hardware' } })
  fireEvent.click(screen.getByRole('button', { name: 'Preview roster' }))
  expect(await screen.findByText(/Row 2: “Hardware” is not a track for this event/)).toBeDefined()
  expect(screen.queryByRole('button', { name: 'Replace roster' })).toBeNull()
  expect(update).not.toHaveBeenCalled()
})

const sampleTeam = {
  id: '4728a29c-052c-424e-9f1b-82437b539b69', name: 'Team Cove', project: 'Tidal storage', pitchOrder: 1,
  description: 'A compact storage system for tidal energy.', teamLead: 'Kai Noor', organization: 'Coast Lab', active: true,
  members: [
    { name: 'Kai Noor', sap: '000124', email: 'kai@example.org' },
    { name: 'Riley Chen', sap: null, email: null },
  ],
}

const sampleJudge = { id: 'judge-cove', displayName: 'Alex Rivera', loginId: 'PR-0123456789AB', seat: 1, active: true }

function renderSetup(section: 'teams' | 'judges', { teamId, judging = false, completed = false, team = sampleTeam, teams, tracks = [], judges = [sampleJudge] }: {
  teamId?: string
  judging?: boolean
  completed?: boolean
  team?: Setup['teams'][number]
  teams?: Setup['teams']
  tracks?: string[]
  judges?: Setup['judges']
} = {}) {
  const update = vi.fn<Update>(async () => {})
  render(<MemoryRouter><OrganizerRosterPage section={section} teamId={teamId} update={update}
    preview={async () => ({ rows: [], errors: [] })} data={{
      competition: { id: 'event', name: 'RIXON 26', slug: 'rixon-26', status: completed ? 'COMPLETED' : judging ? 'JUDGING' : 'SETUP', logoUrl: null, tracks },
      teams: teams ?? [team], judges, rubric: [],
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
  for (const query of ['ridge', 'entry 028', 'HARDWARE']) {
    fireEvent.change(search, { target: { value: query } })
    expect(screen.getByRole('row', { name: 'Team Ridge' })).toBeDefined()
    expect(screen.queryByRole('row', { name: 'Team Cove' })).toBeNull()
    expect(screen.getByText('Showing 1 of 2 teams')).toBeDefined()
  }
  fireEvent.change(search, { target: { value: 'missing' } })
  expect(screen.getByRole('heading', { name: 'No matching teams' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(document.activeElement).toBe(search)
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(3)

})

it.each([{ tracks: ['Hardware', 'Software'] }, { tracks: [] }])('collects complete team records with event tracks $tracks', async ({ tracks }) => {
  const update = renderSetup('teams', { tracks })
  fireEvent.click(screen.getByRole('button', { name: 'Add team' }))
  const form = within(screen.getByRole('form', { name: 'New team' }))
  if (tracks.length) {
    const track = form.getByRole('combobox', { name: 'Selected track' })
    expect(track.hasAttribute('required')).toBe(true)
    expect(within(track).getAllByRole('option').map(option => option.textContent)).toEqual(['Choose a track', ...tracks])
    fireEvent.change(track, { target: { value: 'Software' } })
  } else {
    expect(form.queryByLabelText('Selected track')).toBeNull()
  }
  fireEvent.change(form.getByLabelText('Project title'), { target: { value: 'Orbit map' } })
  for (const [label, value] of [
    ['Entry ID', '22'], ['Team size', '3'], ['Team lead', 'Ada Gray'],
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
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^Add team$/ }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(update).toHaveBeenCalledWith('/teams', 'POST', expect.objectContaining({
    name: 'Orbit map', project: 'Orbit map', pitchOrder: 2, teamLead: 'Ada Gray', registrationEntryId: '22',
    registration: {
      ...(tracks.length ? { track: 'Software' } : {}),
      teamSize: 3, leadSap: '00100', leadEmail: 'ada@example.org', leadPhone: '+923001234567',
      degreeProgram: 'Software Engineering', semester: '6',
    },
    businessModel: Object.fromEntries(businessModelFields.map(([key]) => [key, 'An example response.'])), members: [
      { name: 'Mira Ortiz', sap: '00123', email: 'mira@example.org' },
      { name: 'Luca Singh', sap: '00456', email: 'luca@example.org' },
    ],
  }))
})

it('connects required field errors and leaves incomplete teams unsaved', async () => {
  const update = renderSetup('teams', { tracks: ['Software'] })
  fireEvent.click(screen.getByRole('button', { name: 'Add team' }))
  const form = within(screen.getByRole('form', { name: 'New team' }))
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add team' }))
  expect(form.getByRole('alert').textContent).toContain('Review the highlighted fields.')
  const field = form.getByLabelText('Entry ID')
  const feedback = document.getElementById(field.getAttribute('aria-describedby') ?? '')
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect(feedback?.textContent).toBe('Complete this field.')
  const track = form.getByRole('combobox', { name: 'Selected track' })
  expect(track.getAttribute('aria-invalid')).toBe('true')
  expect(document.getElementById(track.getAttribute('aria-describedby') ?? '')?.textContent).toBe('Choose a track from this event’s list.')
  fireEvent.change(track, { target: { value: 'Software' } })
  expect(track.hasAttribute('aria-invalid')).toBe(false)
  expect(update).not.toHaveBeenCalled()
})

it('opens the organizer team drawer with member contact details', () => {
  renderSetup('teams')
  fireEvent.click(screen.getByRole('link', { name: 'Team Cove' }))
  const drawer = within(screen.getByRole('dialog', { name: 'Team Cove' }))
  expect(drawer.getAllByText('Tidal storage').length).toBeGreaterThan(0)
  expect(drawer.getByText('000124')).toBeDefined()
  expect(drawer.getByText('kai@example.org')).toBeDefined()
  expect(drawer.getByText('Riley Chen')).toBeDefined()
  fireEvent.click(drawer.getByRole('button', { name: 'Cancel' }))
  expect(screen.queryByRole('dialog')).toBeNull()
})

function editCove() {
  fireEvent.click(screen.getByRole('link', { name: 'Team Cove' }))
  const drawer = within(screen.getByRole('dialog', { name: 'Team Cove' }))
  fireEvent.click(drawer.getByRole('button', { name: 'Edit team details' }))
  return drawer
}

it('shows and changes the track of an imported team without requiring full registration', async () => {
  const team = { ...sampleTeam, registration: { track: ' hardware ' } }
  const update = renderSetup('teams', { team, tracks: ['Hardware', 'Software'] })
  fireEvent.click(screen.getByRole('link', { name: 'Team Cove' }))
  const drawer = within(screen.getByRole('dialog', { name: 'Team Cove' }))
  expect(drawer.getByText(/Tidal storage · hardware/)).toBeDefined()
  fireEvent.click(drawer.getByRole('button', { name: 'Edit team details' }))
  const track = drawer.getByRole<HTMLSelectElement>('combobox', { name: 'Selected track' })
  expect(track.value).toBe('Hardware')
  fireEvent.change(track, { target: { value: 'Software' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Save team details' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(update).toHaveBeenCalledExactlyOnceWith('/teams/' + team.id, 'PATCH', expect.objectContaining({ registration: { track: 'Software' } }))
})

it('manages tracks from the Teams page and explains why assigned tracks cannot be deleted', async () => {
  const team = { ...sampleTeam, active: false, registration: { track: ' hardware ' } }
  const update = renderSetup('teams', { team, tracks: ['Hardware', 'Software'] })
  fireEvent.click(screen.getByRole('button', { name: 'Manage tracks' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Event tracks' }))
  const assigned = dialog.getByRole<HTMLButtonElement>('button', { name: 'Delete Hardware' })
  expect(assigned.disabled).toBe(true)
  expect(document.getElementById(assigned.getAttribute('aria-describedby') ?? '')?.textContent).toContain('Used by 1 team')
  fireEvent.change(dialog.getByRole('textbox', { name: 'Track name' }), { target: { value: ' Climate ' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Add track' }))
  await waitFor(() => expect(update).toHaveBeenCalledWith('/tracks', 'PATCH', { action: 'add', name: 'Climate' }))
  await waitFor(() => expect(dialog.getByRole<HTMLButtonElement>('button', { name: 'Rename Hardware' }).disabled).toBe(false))
  fireEvent.click(dialog.getByRole('button', { name: 'Rename Hardware' }))
  const rename = dialog.getByRole('textbox', { name: 'Rename Hardware' })
  expect(document.activeElement).toBe(rename)
  fireEvent.change(rename, { target: { value: ' Robotics ' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Save name' }))
  await waitFor(() => expect(update).toHaveBeenCalledWith('/tracks', 'PATCH', { action: 'rename', track: 'Hardware', name: 'Robotics' }))
  await waitFor(() => expect(dialog.queryByRole('textbox', { name: 'Rename Hardware' })).toBeNull())
  fireEvent.click(dialog.getByRole('button', { name: 'Move Software up' }))
  await waitFor(() => expect(update).toHaveBeenCalledWith('/tracks', 'PATCH', { action: 'reorder', tracks: ['Software', 'Hardware'] }))
  const unused = dialog.getByRole<HTMLButtonElement>('button', { name: 'Delete Software' })
  await waitFor(() => expect(unused.disabled).toBe(false))
  fireEvent.click(unused)
  await waitFor(() => expect(update).toHaveBeenCalledWith('/tracks', 'PATCH', { action: 'delete', track: 'Software' }))
})

it('shows event tracks without editing controls after completion', () => {
  const update = renderSetup('teams', { completed: true, tracks: ['Hardware'] })
  fireEvent.click(screen.getByRole('button', { name: 'View tracks' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Event tracks' }))
  expect(dialog.getByText('Hardware')).toBeDefined()
  expect(dialog.queryByRole('textbox')).toBeNull()
  expect(dialog.getAllByRole('button').map(button => button.getAttribute('aria-label') ?? button.textContent)).toEqual(['Close', 'Done'])
  expect(update).not.toHaveBeenCalled()
})

it('saves drawer edits without requiring a legacy member to be re-entered', async () => {
  const update = renderSetup('teams')
  const drawer = editCove()
  fireEvent.change(drawer.getByLabelText('Project title'), { target: { value: 'Updated project title' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Save team details' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(update).toHaveBeenCalledExactlyOnceWith('/teams/' + sampleTeam.id, 'PATCH', expect.objectContaining({ project: 'Updated project title' }))
  expect(update.mock.calls[0]?.[2]).not.toHaveProperty('members')
})

it('keeps the original import notes in the drawer without adding a review badge or filter', async () => {
  const team = {
    ...sampleTeam, registrationEntryId: '3', legacyMemberNotes: 'One additional member was listed on the form.',
    registration: {
      track: 'Software', teamSize: 1, degreeProgram: 'Engineering', semester: '6',
      leadSap: '000124', leadEmail: 'kai@example.org', leadPhone: '+923001234567',
    },
  }
  const update = renderSetup('teams', { teams: [team, { ...sampleTeam, id: 'another', name: 'Team Shore' }] })
  expect(screen.queryByText(/need(s)? review/i)).toBeNull()
  const drawer = editCove()
  fireEvent.click(drawer.getByText('Imported member notes'))
  expect(drawer.getByText(team.legacyMemberNotes)).toBeDefined()
  fireEvent.change(drawer.getByLabelText('Semester'), { target: { value: '7' } })
  fireEvent.click(drawer.getByRole('button', { name: 'Save team details' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  const payload = update.mock.calls[0]?.[2]
  expect(payload).toMatchObject({ registration: { semester: '7', teamSize: 1 } })
  expect(payload).not.toHaveProperty('members')
  expect(payload).not.toHaveProperty('legacyMemberNotes')
})

it('shows the new judge credentials once and restores focus to the add action', async () => {
  const roster = (judges: Setup['judges']): Setup => ({
    competition: { id: 'event', name: 'RIXON 26', slug: 'rixon-26', status: 'SETUP', logoUrl: null, tracks: [] },
    teams: [], judges, rubric: [],
  })
  const update = vi.fn<Update>(async () => {
    const next = roster([sampleJudge])
    rerender(view(next))
    return next
  })
  const view = (data: Setup) => <MemoryRouter><OrganizerRosterPage section="judges" update={update}
    preview={async () => ({ rows: [], errors: [] })} data={data} /></MemoryRouter>
  const { rerender } = render(view(roster([])))
  expect(screen.getByRole('heading', { level: 1, name: 'Judges' })).toBeDefined()
  expect(screen.getByText('0 / 20')).toBeDefined()
  expect(screen.getByRole('heading', { name: 'No judges yet' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Add the first judge' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Add judge' }))
  fireEvent.change(dialog.getByLabelText('Judge name'), { target: { value: sampleJudge.displayName } })
  fireEvent.change(dialog.getByLabelText('Password'), { target: { value: 'fixture-pass-1234' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Add judge' }))
  const credentials = within(await screen.findByRole('dialog', { name: 'Share these with Alex Rivera' }))
  expect(credentials.getByText(sampleJudge.loginId)).toBeDefined()
  expect(credentials.getByText('fixture-pass-1234')).toBeDefined()
  expect(update).toHaveBeenCalledExactlyOnceWith('/judges', 'POST', { displayName: sampleJudge.displayName, password: 'fixture-pass-1234' })
  fireEvent.click(credentials.getByRole('button', { name: 'Done' }))
  expect(screen.queryByText('fixture-pass-1234')).toBeNull()
  expect(screen.queryByText(sampleJudge.loginId)).toBeNull()
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Add judge' })))
})

it('offers Add team in the empty roster and omits its filters', () => {
  renderSetup('teams', { teams: [] })
  expect(screen.getByRole('heading', { name: 'No teams yet' })).toBeDefined()
  expect(screen.queryByRole('searchbox', { name: 'Search teams' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Add team' }))
  expect(screen.getByRole('dialog', { name: 'Add team' })).toBeDefined()
})

it('allows adding judges during judging and keeps the account actions available', async () => {
  const update = renderSetup('judges', { judging: true })
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Add judge' }).disabled).toBe(false)
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Alex Rivera' }))
  expect(screen.getByRole('menuitem', { name: 'Remove' })).toBeDefined()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Pause sign-in' }))
  const confirm = within(await screen.findByRole('dialog', { name: 'Pause sign-in for Alex Rivera?' }))
  expect(confirm.getByText(/Scores are kept/)).toBeDefined()
  fireEvent.click(confirm.getByRole('button', { name: 'Pause sign-in' }))
  await waitFor(() => expect(update).toHaveBeenCalledExactlyOnceWith('/judges/judge-cove', 'PATCH', { active: false }))
})

it.each([7, 20])('lists a panel of %i judges and explains removal and capacity limits', size => {
  renderSetup('judges', {
    judging: true,
    judges: Array.from({ length: size }, (_, index) => ({
      ...sampleJudge, id: 'judge-' + index, seat: index + 1, displayName: 'Panelist ' + (index + 1),
      submittedBallots: index === 0 ? 1 : 0, activeTeamBallots: 0,
    })),
  })
  expect(screen.getAllByRole('row', { name: /^Panelist/ })).toHaveLength(size)
  expect(screen.queryByText(/seat/i)).toBeNull()
  expect(screen.getByText(`${size} of 20 judges. Sign-in IDs only work for RIXON 26.`)).toBeDefined()
  const first = within(screen.getByRole('row', { name: 'Panelist 1' }))
  expect(first.queryByText('Has submitted ballots.')).toBeNull()
  fireEvent.click(first.getByRole('button', { name: 'Actions for Panelist 1' }))
  expect(first.getByRole('menuitem', { name: 'Remove' }).getAttribute('aria-disabled')).toBe('true')
  expect(first.getByText('Has submitted ballots.')).toBeDefined()
  if (size === 20) {
    expect(screen.queryByRole('button', { name: 'Add judge' })).toBeNull()
    expect(screen.getByText('This event already has 20 judges.')).toBeDefined()
  } else {
    expect(screen.getByRole('button', { name: 'Add judge' })).toBeDefined()
  }
})

it('confirms regeneration of a judge login ID', async () => {
  const update = renderSetup('judges')
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Alex Rivera' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Regenerate sign-in ID' }))
  const confirm = within(screen.getByRole('dialog', { name: 'Regenerate sign-in ID for Alex Rivera?' }))
  fireEvent.click(confirm.getByRole('button', { name: 'Regenerate sign-in ID' }))
  await waitFor(() => expect(update).toHaveBeenCalledExactlyOnceWith('/judges/judge-cove', 'PATCH', { regenerateLoginId: true }))
})

it('keeps team fields editable while judging is open', async () => {
  const update = renderSetup('teams', { judging: true, team: { ...sampleTeam, registrationEntryId: '028' } })
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Add team' }).disabled).toBe(false)
  expect(screen.queryByRole('button', { name: 'Import CSV' })).toBeNull()
  const dialog = editCove()
  for (const label of ['Pitch number', 'Entry ID', 'Active on the roster']) {
    expect(dialog.getByLabelText<HTMLInputElement>(label).disabled).toBe(false)
  }
  fireEvent.change(dialog.getByLabelText('Pitch number'), { target: { value: '2' } })
  fireEvent.change(dialog.getByLabelText('Project title'), { target: { value: 'Updated project title' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Save team details' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(update).toHaveBeenCalledExactlyOnceWith('/teams/' + sampleTeam.id, 'PATCH', {
    name: 'Team Cove', project: 'Updated project title', description: sampleTeam.description, pitchOrder: 2,
    teamLead: sampleTeam.teamLead, organization: sampleTeam.organization,
  })
})

it('filters only inactive teams and reports counts', () => {
  renderSetup('teams', { teams: [sampleTeam, { ...sampleTeam, id: 'off', name: 'Team Dune', active: false, submittedBallots: 1 }] })
  expect(screen.getByRole('button', { name: 'All 2' })).toBeDefined()
  expect(screen.getByRole('button', { name: 'Active 1' })).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Inactive 1' }))
  expect(screen.queryByRole('row', { name: 'Team Cove' })).toBeNull()
  const inactive = within(screen.getByRole('row', { name: 'Team Dune' }))
  expect(inactive.getByText('Inactive')).toBeDefined()
  fireEvent.click(inactive.getByRole('button', { name: 'Actions for Team Dune' }))
  expect(inactive.getByRole('menuitem', { name: 'Activate' })).toBeDefined()
})

it('disables Delete and explains the reason for a scored team', () => {
  const update = renderSetup('teams', { judging: true, team: { ...sampleTeam, submittedBallots: 2 } })
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Team Cove' }))
  const deleteItem = screen.getByRole('menuitem', { name: 'Delete' })
  expect(deleteItem.getAttribute('aria-disabled')).toBe('true')
  expect(screen.getByText('Has submitted ballots.')).toBeDefined()
  fireEvent.click(deleteItem)
  expect(update).not.toHaveBeenCalled()
})

it('confirms deletion of an unscored team', async () => {
  const update = renderSetup('teams', { judging: true, team: { ...sampleTeam, submittedBallots: 0 } })
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Team Cove' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
  const confirm = within(screen.getByRole('dialog', { name: 'Delete Team Cove?' }))
  fireEvent.click(confirm.getByRole('button', { name: 'Delete team' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(update).toHaveBeenCalledExactlyOnceWith('/teams/' + sampleTeam.id, 'DELETE')
})

it.each([
  ['teams', ['Add team', 'Import CSV', 'Edit Team Cove', 'Delete Team Cove', 'Deactivate Team Cove']],
  ['judges', ['Add judge', 'Edit judge details', 'Pause access', 'Reset password', 'Actions for Alex Rivera']],
] as const)('keeps the completed %s list read-only', (section, actions) => {
  const update = renderSetup(section, { completed: true })
  expect(screen.getByRole('heading', { name: section === 'teams' ? 'Teams' : 'Judges' })).toBeDefined()
  for (const action of actions) expect(screen.queryByRole('button', { name: action })).toBeNull()
  expect(update).not.toHaveBeenCalled()
})

it('masks a judge ID and copies the complete value', async () => {
  const clipboard = vi.fn(async () => {})
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: clipboard } })
  try {
    renderSetup('judges')
    expect(screen.getByText('PR-••••••••89AB')).toBeDefined()
    expect(screen.queryByText(sampleJudge.loginId)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Copy judge ID' }))
    expect((await screen.findByRole('status')).textContent).toBe('Copied')
    expect(clipboard).toHaveBeenCalledExactlyOnceWith(sampleJudge.loginId)
  } finally { Reflect.deleteProperty(navigator, 'clipboard') }
})

it('validates a reset password before updating the judge account', async () => {
  const update = renderSetup('judges', { judging: true })
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Alex Rivera' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Reset password' }))
  const dialog = within(screen.getByRole('dialog', { name: 'Reset password for Alex Rivera' }))
  const field = dialog.getByLabelText('New password')
  fireEvent.change(field, { target: { value: 'short' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Reset password' }))
  expect(field.getAttribute('aria-invalid')).toBe('true')
  expect(dialog.getByText('Use a password of at least 12 characters and at most 72 bytes.')).toBeDefined()
  expect(update).not.toHaveBeenCalled()
  fireEvent.change(field, { target: { value: 'fixture-reset-1234' } })
  fireEvent.click(dialog.getByRole('button', { name: 'Reset password' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  expect(update).toHaveBeenCalledExactlyOnceWith('/judges/judge-cove', 'PATCH', { password: 'fixture-reset-1234' })
})

const eventId = 'c3d2ab0f-b2ba-458d-a4e9-65e3aae12c70'
const setupPath = '/api/organizer/setup/' + eventId
const teamsPath = '/organizer/events/' + eventId + '/teams'
const mockEvent = {
  id: eventId, name: 'RIXON 26', edition: null, status: 'JUDGING', isCurrent: true, createdAt: null,
  startedAt: null, completedAt: null, teamCount: 1, activeTeamCount: 1, judgeCount: 1,
  activeCriterionCount: 1, tracks: [], submittedBallots: 0, requiredBallots: 3, winnerTeamName: null,
} as const
const mockSession = {
  user: { id: eventId, displayName: 'Organizer', role: 'ORGANIZER' },
  csrfToken: 'fixture-' + '0'.repeat(32), expiresAt: '2026-12-06T00:00:00.000Z',
}

function renderRosterRoute(path: string, { ballotArrives = false } = {}) {
  let team = { ...sampleTeam, submittedBallots: 0 }
  const view = () => ({
    competition: { id: eventId, name: mockEvent.name, slug: 'rixon-26', status: mockEvent.status, logoUrl: null, tracks: mockEvent.tracks },
    teams: [team], judges: [{ ...sampleJudge, id: eventId }], rubric: [],
  })
  const fetcher = vi.fn(async (input: string, options?: RequestInit) => {
    if (input === '/api/session') return Response.json(mockSession)
    if (input === '/api/organizer/events') return Response.json([mockEvent])
    if (input === '/api/organizer/events/' + eventId) return Response.json(mockEvent)
    if (input === setupPath) return Response.json(view())
    if (input === setupPath + '/teams/' + team.id && options?.method === 'PATCH') {
      team = { ...team, ...JSON.parse(String(options.body)) }
      return Response.json(view())
    }
    if (input === setupPath + '/teams/' + team.id && options?.method === 'DELETE' && ballotArrives) {
      team = { ...team, submittedBallots: 1 }
      return Response.json({ error: { code: 'TEAM_HAS_SCORES', message: 'Deactivate it instead.' } }, { status: 409 })
    }
    return Response.json({ error: { message: 'Unexpected request in the roster test.' } }, { status: 404 })
  })
  vi.stubGlobal('fetch', fetcher)
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<QueryClientProvider client={new QueryClient()}><RouterProvider router={router} /></QueryClientProvider>)
  return { fetcher, router }
}

it('redirects legacy teams and sends live activation changes to the current event', async () => {
  const { fetcher, router } = renderRosterRoute('/organizer/teams')
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Team Cove' }))
  expect(router.state.location.pathname).toBe(teamsPath)
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Add team' }).disabled).toBe(false)
  expect(screen.queryByRole('button', { name: 'Import CSV' })).toBeNull()
  fireEvent.click(screen.getByRole('menuitem', { name: 'Deactivate' }))
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Deactivate' }))
  await screen.findByText('Inactive')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Team Cove' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Activate' }))
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Activate' }))
  await screen.findByText('Active', { exact: true })
  const teamPath = setupPath + '/teams/' + sampleTeam.id
  expect(fetcher.mock.calls.filter(([path]) => path === teamPath).map(([, options]) => [options?.method, options?.body]))
    .toEqual([['PATCH', '{"active":false}'], ['PATCH', '{"active":true}']])
})

it('redirects legacy setup judge links to the current event', async () => {
  const { router } = renderRosterRoute('/organizer/setup?section=judges')
  expect(await screen.findByRole('heading', { name: 'Judges' })).toBeDefined()
  expect(router.state.location.pathname).toBe('/organizer/events/' + eventId + '/judges')
})

it('switches a delete confirmation to deactivation when a ballot arrives', async () => {
  const { fetcher } = renderRosterRoute(teamsPath, { ballotArrives: true })
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Team Cove' }))
  fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
  const confirm = within(screen.getByRole('dialog', { name: 'Delete Team Cove?' }))
  fireEvent.click(confirm.getByRole('button', { name: 'Delete team' }))
  const blocked = within(await screen.findByRole('dialog', { name: 'Deactivate Team Cove?' }))
  expect(blocked.queryByRole('button', { name: 'Delete team' })).toBeNull()
  fireEvent.click(blocked.getByRole('button', { name: 'Deactivate' }))
  await screen.findByText('Inactive')
  const teamPath = setupPath + '/teams/' + sampleTeam.id
  expect(fetcher.mock.calls.filter(([path]) => path === teamPath).map(([, options]) => [options?.method, options?.body]))
    .toEqual([['DELETE', undefined], ['PATCH', '{"active":false}']])
})
