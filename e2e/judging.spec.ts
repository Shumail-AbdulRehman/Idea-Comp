import { criteria, judges, presenter, sampleBusinessModel, sampleRegistration, setupApiPath, teams } from './data'
import { expect, openAccount, origin, signIn, test, useAccount, withDatabase } from './fixtures'

test('signs in with unique account credentials and revokes access on sign-out', async ({ page }) => {
  await page.goto('/judge')
  await expect(page).toHaveURL(/sign-in/)
  await expect(page.getByRole('button', { name: 'Organizer', exact: true })).toHaveCount(0)
  expect((await page.request.get('/api/session/demo')).status()).toBe(404)
  expect((await page.request.post('/api/demo/reset', { headers: { Origin: origin } })).status()).toBe(404)
  await signIn(page, judges[0]!)
  await page.reload()
  await expect(page.getByRole('heading', { name: presenter.name, exact: true })).toBeVisible()
  await page.getByText(judges[0]!.name, { exact: true }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/sign-in/)
  expect((await page.request.get('/api/judge/dashboard')).status()).toBe(401)
})

test('judges pick up a presenter change through ordinary HTTP refresh', async ({ browser, page, playwright, sessions }) => {
  const secondContext = await openAccount(browser, sessions.observer)
  const organizer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  try {
    const appSockets: string[] = []
    const judgeTwo = await secondContext.newPage()
    for (const judge of [page, judgeTwo]) judge.on('websocket', socket => {
      if (new URL(socket.url()).pathname.startsWith('/socket.io')) appSockets.push(socket.url())
    })
    await useAccount(page.context(), sessions.judge)
    await page.goto('/judge')
    await judgeTwo.goto('/judge')
    for (const judge of [page, judgeTwo]) await expect(judge.getByRole('heading', { name: 'Team Nova', exact: true })).toBeVisible()
    await page.bringToFront()
    const refreshed = page.waitForResponse(async response =>
      response.url().endsWith('/api/judge/dashboard') && response.ok() && (await response.json()).presenter?.name === 'Team Quantum')
    const moved = await organizer.patch('/api/organizer/presentation/presenter', {
      headers: sessions.organizer.headers, data: { action: 'next' },
    })
    expect(moved.status()).toBe(200)
    await refreshed
    await expect(page.getByRole('heading', { name: 'Team Quantum', exact: true })).toBeVisible()
    await judgeTwo.bringToFront()
    await expect(judgeTwo.getByRole('heading', { name: 'Team Quantum', exact: true })).toBeVisible()
    expect(appSockets).toEqual([])
  } finally {
    await secondContext.close()
    await organizer.dispose()
  }
})

test('keeps unsubmitted selections local and saves all ten scores only on confirmation', async ({ context, page, playwright, sessions }) => {
  const legacyNotes = 'Original workbook entry with sample member and contact details.'
  await withDatabase(async db => {
    await db.query(`UPDATE "Team" SET "registrationEntryId"=$1, registration=$2, "businessModel"=$3, "legacyMemberNotes"=$4 WHERE id=$5`,
      ['03', sampleRegistration, sampleBusinessModel, legacyNotes, presenter.id])
    await db.query('DELETE FROM "Ballot" WHERE "teamId" = $1 AND "judgeId" = $2', [teams[0]!.id, judges[0]!.id])
  })
  const organizer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  try {
    const setup = await organizer.get(setupApiPath)
    expect(setup.status()).toBe(200)
    expect((await organizer.get('/api/judge/teams/' + presenter.id)).status()).toBe(403)
    expect((await setup.json()).teams).toEqual(expect.arrayContaining([expect.objectContaining({
      id: presenter.id, registration: sampleRegistration, legacyMemberNotes: legacyNotes,
    })]))
  } finally {
    await organizer.dispose()
  }
  const anonymous = await playwright.request.newContext({ baseURL: origin })
  try {
    expect((await anonymous.get('/api/judge/teams/' + presenter.id)).status()).toBe(401)
  } finally {
    await anonymous.dispose()
  }
  const writes: string[] = []
  page.on('request', request => {
    if (new URL(request.url()).pathname.startsWith('/api/ballots/') && request.method() !== 'GET') writes.push(request.method())
  })
  await useAccount(context, sessions.judge)
  await page.goto('/judge')
  await page.getByRole('navigation', { name: 'Judge workspace' }).getByRole('link', { name: 'Teams', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search teams' }).fill('Nova')
  await expect(page.getByRole('link', { name: 'Team Alpha', exact: true })).toHaveCount(0)
  await page.getByRole('link', { name: 'Team Nova', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Team Nova', exact: true })).toBeVisible()
  await expect(page.getByText('Intelligent Transportation System')).toBeVisible()
  await expect(page.getByRole('list', { name: 'Team roster' })).toContainText('Omar Shah')
  await expect(page.getByRole('list', { name: 'Team roster' })).toContainText('Sana Noor')
  await expect(page.getByText(presenter.project + ' · ' + sampleRegistration.track, { exact: true })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Team roster' })
    .getByText(sampleRegistration.degreeProgram + ', semester ' + sampleRegistration.semester, { exact: true })).toBeVisible()
  for (const detail of Object.values(sampleBusinessModel)) {
    await expect(page.getByText(detail, { exact: true })).toBeVisible()
  }
  const contacts = [
    '0012345', 'omar@example.test', '0098765', 'sana@example.test',
    sampleRegistration.leadSap, sampleRegistration.leadEmail, sampleRegistration.leadPhone, legacyNotes,
  ]
  for (const contact of contacts) {
    await expect(page.getByText(contact, { exact: true })).toBeVisible()
  }
  await expect(page.getByRole('link', { name: sampleRegistration.leadEmail, exact: true })).toHaveAttribute('href', 'mailto:' + sampleRegistration.leadEmail)
  await expect(page.getByRole('link', { name: sampleRegistration.leadPhone, exact: true })).toHaveAttribute('href', 'tel:' + sampleRegistration.leadPhone)
  const profile = await page.request.get('/api/judge/teams/' + presenter.id)
  expect(profile.status()).toBe(200)
  const details = await profile.json()
  expect(details).toMatchObject({
    registrationEntryId: '03',
    registration: sampleRegistration,
    businessModel: sampleBusinessModel,
    members: [
      expect.objectContaining({ name: 'Omar Shah', sap: '0012345', email: 'omar@example.test' }),
      expect.objectContaining({ name: 'Sana Noor', sap: '0098765', email: 'sana@example.test' }),
    ],
    legacyMemberNotes: legacyNotes,
  })

  await page.setViewportSize({ width: 1440, height: 900 })
  const profileNavigation = page.getByRole('navigation', { name: 'On this page' })
  await profileNavigation.getByRole('link', { name: 'Customers and market' }).click()
  await expect(page).toHaveURL(/#customers-and-market$/)
  await expect(page.getByRole('heading', { name: 'Customers and market' })).toBeInViewport()
  await page.getByRole('link', { name: 'Score this team' }).click()
  const groups = page.getByRole('radiogroup')
  await expect(groups).toHaveCount(10)
  const send = page.getByRole('button', { name: /^(Submit ballot ·|Review and submit$)/ })
  await expect(send).toBeDisabled()
  const first = groups.first().getByRole('radio', { name: '5 Excellent' })
  await first.check()
  const record = await page.request.get('/api/ballots/' + presenter.id)
  const scorecard = await record.json()
  expect(scorecard.ballot).toMatchObject({ status: 'NOT_STARTED', scores: [] })
  for (const contact of contacts) {
    expect(JSON.stringify(scorecard)).not.toContain(contact)
  }
  await page.reload()
  await expect(first).toBeChecked()
  for (const group of await groups.all()) await group.getByRole('radio', { name: '5 Excellent' }).check()
  await expect(send).toBeEnabled()
  await send.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('50 / 50', { exact: true })).toBeVisible()
  expect(writes).toEqual([])
  await dialog.getByRole('button', { name: 'Submit ballot', exact: true }).click()
  await expect(page.getByRole('link', { name: 'Next: score Team Alpha, pitch 01' })).toHaveAttribute('href', '/judge/evaluate/' + teams[0]!.id)
  expect(writes).toEqual(['PUT'])
  await expect(page).toHaveURL('/judge')
  await page.goto('/judge/evaluate/' + presenter.id)
  await expect(first).toBeChecked()
  await expect(first).toBeDisabled()
  await page.getByRole('navigation', { name: 'Judge workspace' }).getByRole('link', { name: 'Teams', exact: true }).click()
  await page.getByRole('button', { name: /^Scored \d+$/ }).click()
  await expect(page.getByRole('link', { name: 'View ballot Team Nova' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Judge workspace' }).getByRole('link', { name: 'Leaderboard' }).click()
  const ranked = page.getByRole('list', { name: 'Ranked teams' })
  await expect(ranked.getByRole('listitem').filter({ hasText: 'Team Nova' })).toContainText('137')

  await useAccount(context, sessions.observer)
  await page.reload()
  await expect(ranked.getByRole('listitem').filter({ hasText: 'Team Nova' })).toContainText('137')
})

test('rejects incomplete and concurrent duplicate submissions while keeping judge remarks private', async ({ playwright, sessions }) => {
  const one = await playwright.request.newContext({ baseURL: origin, storageState: sessions.judge.state })
  const two = await playwright.request.newContext({ baseURL: origin, storageState: sessions.observer.state })
  const organizer = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  try {
    const { headers } = sessions.judge
    const path = '/api/ballots/' + presenter.id
    const data = { scores: criteria.map(criterion => ({ criterionId: criterion.id, points: 5 })), remarks: 'Judge 1 private' }
    expect((await one.put(path + '/draft', { headers, data })).status()).toBe(404)
    expect((await organizer.post(path + '/unlock', { headers: sessions.organizer.headers, data: { judgeId: judges[0]!.id } })).status()).toBe(404)
    expect((await organizer.put(path + '/submit', { headers: sessions.organizer.headers, data })).status()).toBe(403)
    expect((await one.put(path + '/submit', { headers: { Origin: origin }, data })).status()).toBe(403)
    expect((await one.put(path + '/submit', { headers, data: { ...data, scores: data.scores.slice(1) } })).status()).toBe(400)
    const firstTwo = await Promise.all([
      one.put(path + '/submit', { headers, data }),
      one.put(path + '/submit', { headers, data }),
    ])
    expect(firstTwo.map(response => response.status()).sort()).toEqual([200, 409])
    expect((await one.put(path + '/submit', { headers, data: { ...data, remarks: 'Replacement' } })).status()).toBe(409)
    expect((await (await one.get(path)).json()).ballot.remarks).toBe('Judge 1 private')
    const other = await (await two.get(path)).json()
    expect(other.ballot).toMatchObject({ status: 'SUBMITTED', remarks: '' })
    expect(other.ballot.scores.reduce((sum: number, score: { points: number }) => sum + score.points, 0)).toBe(42)
  } finally {
    await one.dispose()
    await two.dispose()
    await organizer.dispose()
  }
})
