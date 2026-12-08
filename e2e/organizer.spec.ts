import { criteria, judges, organizerEventPath, presenter, sampleBusinessModel, sampleRegistration, setupApiPath } from './data'
import { credentialRequest, expect, finishOutstandingBallots, fixturePassword, openRowActions, origin, session, test, useAccount } from './fixtures'

test('disabling a judge revokes their session and preserves standings, ties and the ballot requirement', async ({ context, page, playwright, sessions }) => {
  const viewer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.observer.state })
  const target = await playwright.request.newContext({ baseURL: origin })
  const organizer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  try {
    await session(target, judges[2]!)
    const standingsBefore = await (await viewer.get('/api/standings')).json()
    expect(standingsBefore.teams.filter((team: { rank: number | null }) => team.rank === 1)).toHaveLength(2)
    const controlBefore = await (await organizer.get('/api/organizer/presentation')).json()
    await useAccount(context, sessions.organizer)
    await page.goto('/organizer/setup?section=judges')
    await expect(page).toHaveURL(organizerEventPath + '/judges')
    const workspace = page.getByRole('navigation', { name: 'Event workspace' })
    await expect(workspace.getByRole('link', { name: 'Setup', exact: true })).toHaveCount(0)
    const judge = page.getByRole('row', { name: judges[2]!.name, exact: true })
    await openRowActions(judge, judges[2]!.name)
    await judge.getByRole('menuitem', { name: 'Pause sign-in', exact: true }).click()
    const pauseDialog = page.getByRole('dialog', { name: /^Pause sign-in for / })
    await pauseDialog.getByRole('button', { name: 'Pause sign-in', exact: true }).click()
    await expect(pauseDialog).toBeHidden()
    await openRowActions(judge, judges[2]!.name)
    await expect(judge.getByRole('menuitem', { name: 'Resume sign-in', exact: true })).toBeVisible()
    expect((await target.get('/api/judge/dashboard')).status()).toBe(401)
    expect((await credentialRequest(target, judges[2]!)).status()).toBe(401)

    const standingsAfter = await (await viewer.get('/api/standings')).json()
    expect(standingsAfter).toEqual(standingsBefore)
    const controlAfter = await (await organizer.get('/api/organizer/presentation')).json()
    expect(controlAfter).toMatchObject({ required: controlBefore.required, submitted: controlBefore.submitted })
    expect((await organizer.post('/api/organizer/presentation/lifecycle', {
      headers: sessions.organizer.headers, data: { action: 'close' },
    })).status()).toBe(409)

    await openRowActions(judge, judges[2]!.name)
    await judge.getByRole('menuitem', { name: 'Resume sign-in', exact: true }).click()
    const resumeDialog = page.getByRole('dialog', { name: /^Resume sign-in for / })
    await resumeDialog.getByRole('button', { name: 'Resume sign-in', exact: true }).click()
    await expect(resumeDialog).toBeHidden()
    await openRowActions(judge, judges[2]!.name)
    await expect(judge.getByRole('menuitem', { name: 'Pause sign-in', exact: true })).toBeVisible()
    await session(target, judges[2]!)
    expect((await target.get('/api/judge/dashboard')).status()).toBe(200)
  } finally {
    await viewer.dispose()
    await target.dispose()
    await organizer.dispose()
  }
})

test.describe('event setup', () => {
  test.use({ fixtureStatus: 'SETUP' })

  test('reloads the organizer roster after an incompatible response', async ({ context, page, sessions }) => {
    await useAccount(context, sessions.organizer)
    const setupApi = '**' + setupApiPath
    await page.route(setupApi, route => route.fulfill({ json: { teams: [{ unexpectedDebugField: 'synthetic' }] } }))
    await page.goto(organizerEventPath + '/teams')
    await expect(page.getByRole('heading', { name: 'Team roster unavailable' })).toBeVisible()
    await expect(page.getByText('Reload PitchRank to make sure you have the latest version.')).toBeVisible()
    await expect(page.getByText('unexpectedDebugField')).toHaveCount(0)

    await page.unroute(setupApi)
    await page.getByRole('button', { name: 'Reload PitchRank', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Teams', exact: true })).toBeVisible()
    await expect(page.getByRole('searchbox', { name: 'Search teams' })).toBeVisible()
  })

  test('creates a team with multiple members, shows its full organizer profile and removes it', async ({ context, page, sessions }) => {
    await useAccount(context, sessions.organizer)
    await page.goto(organizerEventPath + '/teams')
    await expect(page.getByRole('searchbox', { name: 'Search teams' })).toBeVisible()
    await page.getByRole('button', { name: 'Add team', exact: true }).click()
    const addDialog = page.getByRole('dialog', { name: 'Add team', exact: true })
    const form = addDialog.getByRole('form', { name: 'New team' })
    await addDialog.getByRole('button', { name: 'Add team', exact: true }).click()
    await expect(form.getByRole('alert')).toContainText('Review the highlighted fields.')
    await form.getByRole('button', { name: 'Go to first field' }).click()
    await expect(form.getByLabel('Project title', { exact: true })).toBeFocused()
    const fields = {
      'Entry ID': '028',
      'Project title': 'Water monitoring',
      'Pitch number': '8',
      'Team size': String(sampleRegistration.teamSize),
      'Team lead': 'Nico Palmer',
      'SAP ID / Reg No.': sampleRegistration.leadSap,
      'Lead email address': sampleRegistration.leadEmail,
      'WhatsApp / Phone': sampleRegistration.leadPhone,
      'Degree program': sampleRegistration.degreeProgram,
      'Semester': sampleRegistration.semester,
    }
    for (const [label, value] of Object.entries(fields)) {
      await form.getByLabel(label, { exact: true }).fill(value)
    }
    await expect(form.getByLabel('Selected track')).toHaveCount(0)
    await expect(form.getByLabel('Registration Timestamp')).toHaveCount(0)
    const projectDetails = form.locator('summary').filter({ hasText: 'Project details' })
    await projectDetails.click()
    await form.getByLabel(/^Team name/).fill('Team Cove')
    await form.getByLabel(/^Project description/).fill('Monitors the water supply.')
    await projectDetails.click()
    for (const [index, name, sap, email] of [
      [1, 'Eli Omar', '001123', 'eli@example.test'],
      [2, 'Sara Ali', '004456', 'sara@example.test'],
    ] as const) {
      await page.getByRole('button', { name: 'Add member', exact: true }).click()
      const member = page.getByRole('group', { name: 'Member ' + index, exact: true })
      await member.getByLabel('Name', { exact: true }).fill(name)
      await member.getByLabel('SAP ID', { exact: true }).fill(sap)
      await member.getByLabel('Email address', { exact: true }).fill(email)
    }
    for (const [key, value] of Object.entries(sampleBusinessModel)) {
      await form.locator(`textarea[name="businessModel.${key}"]`).fill(value)
    }
    await addDialog.getByRole('button', { name: 'Add team', exact: true }).click()
    await expect(addDialog).toHaveCount(0)
    const team = page.getByRole('row', { name: 'Team Cove', exact: true })
    await expect(team).toBeVisible()
    const teamSearch = page.getByRole('searchbox', { name: 'Search teams' })
    const anotherTeam = page.getByRole('row', { name: 'Team Alpha', exact: true })
    await teamSearch.fill('Entry 028')
    await expect(team).toBeVisible()
    await expect(anotherTeam).toHaveCount(0)
    await teamSearch.fill('No matching fixture')
    await expect(page.getByRole('heading', { name: 'No matching teams' })).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(anotherTeam).toBeVisible()
    await team.getByRole('link', { name: 'Team Cove', exact: true }).click()
    await expect(page).toHaveURL(url => url.pathname === organizerEventPath + '/teams' && Boolean(url.searchParams.get('team')))
    const teamId = new URL(page.url()).searchParams.get('team')!
    await page.goto('/organizer/setup?section=teams&team=' + encodeURIComponent(teamId))
    await expect(page).toHaveURL(organizerEventPath + '/teams?team=' + encodeURIComponent(teamId))
    await expect(page.getByRole('heading', { name: 'Team Cove', exact: true })).toBeVisible()
    const drawer = page.getByRole('dialog', { name: 'Team Cove', exact: true })
    await expect(drawer.locator('.pr-overlay-meta')).toContainText('Water monitoring')
    for (const value of ['Eli Omar', '001123', 'eli@example.test', 'Sara Ali', '004456', 'sara@example.test', 'Nico Palmer',
      sampleRegistration.leadSap, sampleRegistration.leadEmail, sampleRegistration.leadPhone]) {
      await expect(page.getByText(value, { exact: true })).toBeVisible()
    }
    await expect(page.getByRole('region', { name: 'Customers and market' })
      .getByText(sampleBusinessModel.economicBuyer, { exact: true })).toBeVisible()

    await drawer.getByRole('button', { name: 'Edit team details' }).click()
    await expect(drawer.getByRole('form')).toBeVisible()
    await expect(drawer.getByLabel('Selected track')).toHaveCount(0)
    await drawer.getByRole('button', { name: 'Cancel' }).click()
    await expect(page).toHaveURL(organizerEventPath + '/teams')
    await openRowActions(team, 'Team Cove')
    await team.getByRole('menuitem', { name: 'Delete', exact: true }).click()
    await page.getByRole('dialog', { name: 'Delete Team Cove?' }).getByRole('button', { name: 'Delete team', exact: true }).click()
    await expect(team).toHaveCount(0)
  })

  test('requires a complete manual registration and supports one-person teams', async ({ context, page, sessions }) => {
    await useAccount(context, sessions.organizer)
    const base = {
      name: 'Water monitoring', project: 'Water monitoring', teamLead: 'Nico Palmer', pitchOrder: 8,
      registrationEntryId: '028', registration: { ...sampleRegistration, teamSize: 1 }, businessModel: sampleBusinessModel, members: [],
    }
    function create(data: object) {
      return page.request.post(setupApiPath + '/teams', { headers: sessions.organizer.headers, data })
    }
    expect((await create({ ...base, registration: { ...base.registration, leadPhone: '' } })).status()).toBe(400)
    expect((await create({ ...base, businessModel: { ...sampleBusinessModel, economicBuyer: '' } })).status()).toBe(400)
    expect((await create({ ...base, registration: { ...base.registration, teamSize: 2 } })).status()).toBe(400)

    const created = await create(base)
    expect(created.status()).toBe(201)
    const { teams } = await created.json()
    expect(teams).toEqual(expect.arrayContaining([expect.objectContaining({
      registrationEntryId: base.registrationEntryId, registration: base.registration, businessModel: sampleBusinessModel, members: [],
    })]))
    expect((await create({ ...base, pitchOrder: 9 })).status()).toBe(409)
  })

  test('assigns a fresh ID to a replacement judge and allows unscored removal during judging', async ({ context, page, playwright, sessions }) => {
    const organizer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
    const replacement = await playwright.request.newContext({ baseURL: origin })
    const removedJudge = await playwright.request.newContext({ baseURL: origin })
    try {
      await session(removedJudge, judges[2]!)
      await useAccount(context, sessions.organizer)
      await page.goto(organizerEventPath + '/judges')
      const originalJudge = page.getByRole('row', { name: judges[2]!.name, exact: true })
      await openRowActions(originalJudge, judges[2]!.name)
      await originalJudge.getByRole('menuitem', { name: 'Remove', exact: true }).click()
      await page.getByRole('dialog', { name: 'Remove ' + judges[2]!.name + '?' }).getByRole('button', { name: 'Remove', exact: true }).click()
      await expect(originalJudge).toHaveCount(0)
      expect((await removedJudge.get('/api/judge/dashboard')).status()).toBe(401)
      expect((await credentialRequest(removedJudge, judges[2]!)).status()).toBe(401)

      await page.getByRole('button', { name: 'Add judge', exact: true }).click()
      const addDialog = page.getByRole('dialog', { name: 'Add judge', exact: true })
      const form = addDialog.getByRole('form', { name: 'New judge' })
      await form.getByLabel('Judge name', { exact: true }).fill('Judge Avery')
      await form.getByLabel(/^Password/).fill(fixturePassword)
      await addDialog.getByRole('button', { name: 'Add judge', exact: true }).click()
      const credentials = page.getByRole('dialog', { name: 'Share these with Judge Avery' })
      await expect(credentials.getByText(fixturePassword, { exact: true })).toBeVisible()
      await credentials.getByRole('button', { name: 'Done', exact: true }).click()
      const newJudge = page.getByRole('row', { name: 'Judge Avery', exact: true })
      await expect(newJudge).toBeVisible()
      const before = await (await organizer.get(setupApiPath)).json()
      const loginIds: string[] = before.judges.map((judge: { loginId: string }) => judge.loginId)
      expect(new Set(loginIds).size).toBe(3)
      for (const id of loginIds) expect(id).toMatch(/^PR-[A-F0-9]{12}$/)
      const createdJudge = before.judges.find((judge: { displayName: string }) => judge.displayName === 'Judge Avery')
      const identifier: string = createdJudge.loginId
      await expect(newJudge.getByText('PR-••••••••' + identifier.slice(-4), { exact: true })).toBeVisible()
      await expect(newJudge.getByText(identifier, { exact: true })).toHaveCount(0)
      await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin })
      await newJudge.getByRole('button', { name: 'Copy judge ID' }).click()
      await expect(page.getByRole('status')).toHaveText('Copied')
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(identifier)
      await session(replacement, { identifier })
      expect((await replacement.get('/api/judge/dashboard')).status()).toBe(200)

      await page.getByRole('navigation', { name: 'Event workspace' }).getByRole('link', { name: 'Setup', exact: true }).click()
      await page.getByRole('button', { name: 'Start judging', exact: true }).click()
      const dialog = page.getByRole('dialog', { name: /^Start judging/ })
      await dialog.getByRole('button', { name: 'Start judging', exact: true }).click()
      await expect(dialog).toBeHidden()
      await page.getByRole('navigation', { name: 'Event workspace' }).getByRole('link', { name: 'Teams', exact: true }).click()
      await expect(page).toHaveURL(organizerEventPath + '/teams')
      await expect(page.getByRole('button', { name: 'Add team', exact: true })).toBeEnabled()
      await expect(page.getByRole('button', { name: 'Import CSV', exact: true })).toHaveCount(0)
      const removal = await organizer.delete(setupApiPath + '/judges/' + createdJudge.id,
        { headers: sessions.organizer.headers })
      expect(removal.status()).toBe(200)
      expect((await removal.json()).judges).toHaveLength(2)
      expect((await replacement.get('/api/judge/dashboard')).status()).toBe(401)
    } finally {
      await organizer.dispose()
      await replacement.dispose()
      await removedJudge.dispose()
    }
  })

  test('validates roster CSV and imports member contact data with the official rubric intact', async ({ context, page, sessions }) => {
    await useAccount(context, sessions.organizer)
    await page.goto('/organizer/setup')
    await expect(page).toHaveURL(organizerEventPath + '/teams')
    await page.getByRole('button', { name: 'Import CSV', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Import team roster from CSV' })
    const csv = dialog.getByRole('textbox', { name: 'CSV content' })
    await csv.fill('name,project,pitchOrder\nTeam Cove,Water,1\nTeam Atlas,Maps,1')
    await page.getByRole('button', { name: 'Preview roster' }).click()
    await expect(page.getByText(/already in this CSV/)).toBeVisible()
    await expect(page.getByRole('button', { name: 'Replace roster' })).toHaveCount(0)
    const members = JSON.stringify([{ name: 'Ari Lee', sap: '00012', email: 'ari@example.test' }]).replaceAll('"', '""')
    await csv.fill('name,project,pitchOrder,members\nTeam Cove,Water,1,"' + members + '"')
    await page.getByRole('button', { name: 'Preview roster' }).click()
    await page.getByRole('button', { name: 'Replace roster' }).click()
    await expect(dialog).toHaveCount(0)
    const cove = page.getByRole('row', { name: 'Team Cove', exact: true })
    await cove.getByRole('link', { name: 'Team Cove', exact: true }).click()
    await expect(page.getByText('Ari Lee', { exact: true })).toBeVisible()
    await expect(page.getByText('00012', { exact: true })).toBeVisible()
    const setup = await page.request.get(setupApiPath)
    expect(setup.status()).toBe(200)
    const { rubric } = await setup.json()
    expect(rubric.map((criterion: { name: string }) => criterion.name)).toEqual(criteria.map(criterion => criterion.name))
  })
})

test('closes only after all assigned ballots and keeps them final if judging reopens', async ({ context, page, playwright, sessions }) => {
  const organizer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  const judge = await playwright.request.newContext({ baseURL: origin, storageState: sessions.observer.state })
  try {
    await useAccount(context, sessions.organizer)
    await page.goto('/organizer')
    const close = page.getByRole('main').getByRole('button', { name: /^Close judging/ })
    await expect(close).toBeDisabled()
    expect((await organizer.post('/api/organizer/presentation/lifecycle', {
      headers: sessions.organizer.headers, data: { action: 'close' },
    })).status()).toBe(409)
    await finishOutstandingBallots()
    await expect(close).toBeEnabled()
    await close.click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Close judging', exact: true }).click()
    await expect(dialog).toBeHidden()
    const completed = await (await organizer.get('/api/organizer/presentation')).json()
    expect(completed).toMatchObject({ status: 'COMPLETED', submitted: completed.required })
    await page.getByRole('button', { name: 'Reopen judging', exact: true }).click()
    await dialog.getByRole('button', { name: 'Reopen judging', exact: true }).click()
    await expect(dialog).toBeHidden()
    const reopened = await (await organizer.get('/api/organizer/presentation')).json()
    expect(reopened).toMatchObject({ status: 'JUDGING', submitted: completed.required })
    const resubmit = await judge.put('/api/ballots/' + presenter.id + '/submit', {
      headers: sessions.observer.headers,
      data: { scores: criteria.map(criterion => ({ criterionId: criterion.id, points: 5 })), remarks: 'Replacement' },
    })
    expect(resubmit.status()).toBe(409)
    expect((await resubmit.json()).error.code).toBe('BALLOT_LOCKED')
  } finally {
    await organizer.dispose()
    await judge.dispose()
  }
})
