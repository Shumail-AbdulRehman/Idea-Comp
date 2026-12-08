import type { Locator, Page } from '@playwright/test'
import {
  criteria, event, judges, nextEvent, organizer, organizerEventPath, presenter, sampleBusinessModel, sampleRegistration, teams,
} from './data'
import {
  addNextEvent, captureLayouts, confirmAction, expect, finishOutstandingBallots, fixturePassword, openRowActions,
  origin, signIn, test, useAccount, withDatabase,
} from './fixtures'

const events = '/organizer/events'
const originalSetup = organizerEventPath
const newSetup = events + '/' + nextEvent.id
const controlApi = '**/api/organizer/presentation'
const owed = teams[1]!
const following = teams[3]!
const judgeName = judges[0]!.name
const organizerTabs = (page: Page) => page.getByRole('navigation', { name: 'Event workspace' })
const judgeTabs = (page: Page) => page.getByRole('navigation', { name: 'Judge workspace' })
const teamRow = (page: Page, name: string) => page.getByRole('row', { name, exact: true })

async function makeBallotOwed() {
  await withDatabase(async db => {
    await db.query('DELETE FROM "Ballot" WHERE "teamId"=$1 AND "judgeId"=$2', [owed.id, judges[0]!.id])
  })
}

async function fillTeam(form: Locator, name: string) {
  for (const [label, value] of Object.entries({
    'Project title': name, 'Entry ID': '001', 'Team lead': 'Morgan Hale', 'Team size': '1',
    'Selected track': sampleRegistration.track, 'SAP ID / Reg No.': sampleRegistration.leadSap,
    'Lead email address': sampleRegistration.leadEmail, 'WhatsApp / Phone': sampleRegistration.leadPhone,
    'Degree program': sampleRegistration.degreeProgram, Semester: sampleRegistration.semester,
  })) await form.getByLabel(label, { exact: true }).fill(value)
  for (const [key, value] of Object.entries(sampleBusinessModel)) {
    await form.locator(`textarea[name="businessModel.${key}"]`).fill(value)
  }
}

async function reviewAndSubmit(page: Page, name: string) {
  await page.getByRole('button', { name: 'Review and submit', exact: true }).click()
  const review = page.getByRole('dialog', { name: `Submit ${name}?` })
  await expect(review.getByRole('list', { name: 'Scores to submit' }).getByRole('listitem')).toHaveCount(criteria.length)
  await review.getByRole('button', { name: 'Submit ballot', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Ballot submitted' })).toBeVisible()
  await expect(page).toHaveURL('/judge')
}

test.describe('new event setup', () => {
  test.use({ fixtureStatus: 'SETUP' })

  test('01 creates an event, completes Setup and starts judging', async ({ page, context, sessions }) => {
    await useAccount(context, sessions.organizer)
    await page.goto(events)
    await page.getByRole('button', { name: 'New event', exact: true }).click()
    const modal = page.getByRole('dialog', { name: 'New event' })
    await modal.getByLabel('Event name').fill('City Demo Day')
    await modal.getByLabel('Edition or track (optional)').fill('Climate Cohort')
    await modal.getByLabel('Judging criteria').selectOption(event.id)
    await modal.getByRole('button', { name: 'Create event' }).click()
    await expect(page.getByRole('heading', { name: 'Get City Demo Day ready' })).toBeVisible()
    const root = new URL(page.url()).pathname
    const steps = page.getByRole('region', { name: 'Setup steps' })
    await expect(steps.getByText('Next step', { exact: true })).toHaveCount(1)
    await expect(steps.getByRole('button', { name: 'Start judging' })).toBeDisabled()
    await steps.getByRole('link', { name: 'Add team' }).click()
    await page.getByRole('button', { name: 'Add team', exact: true }).click()
    const drawer = page.getByRole('dialog', { name: 'Add team' })
    await fillTeam(drawer.getByRole('form', { name: 'New team' }), 'Harbor Watch')
    await drawer.getByRole('button', { name: 'Add team', exact: true }).click()
    await expect(teamRow(page, 'Harbor Watch')).toBeVisible()

    await organizerTabs(page).getByRole('link', { name: 'Judges' }).click()
    await page.getByRole('button', { name: 'Add the first judge' }).click()
    const addJudge = page.getByRole('dialog', { name: 'Add judge' })
    await addJudge.getByLabel('Judge name').fill('Mira Patel')
    await addJudge.getByLabel('Password', { exact: true }).fill(fixturePassword)
    await addJudge.getByRole('button', { name: 'Add judge' }).click()
    const credentials = page.getByRole('dialog', { name: 'Share these with Mira Patel' })
    await expect(credentials.getByText(/^PR-[A-F0-9]{12}$/)).toBeVisible()
    await expect(credentials.getByText(fixturePassword, { exact: true })).toBeVisible()
    await credentials.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(page.getByText(fixturePassword, { exact: true })).toHaveCount(0)

    await organizerTabs(page).getByRole('link', { name: 'Setup' }).click()
    await expect(page).toHaveURL(root)
    await expect(steps.getByText('Done', { exact: true })).toHaveCount(3)
    await steps.getByRole('button', { name: 'Make current' }).click()
    await confirmAction(page, 'Make current')
    await expect(steps.getByText('Done', { exact: true })).toHaveCount(4)
    await steps.getByRole('button', { name: 'Start judging' }).click()
    await confirmAction(page, 'Start judging')
    await expect(page.getByRole('region', { name: 'Stage console' })).toBeVisible()
    await expect(organizerTabs(page).getByRole('link', { name: 'Control room' })).toHaveAttribute('aria-current', 'page')
  })
})

test('02 shows the named Make current lock while another event judges', async ({ page, context, sessions }) => {
  await addNextEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(newSetup)
  const steps = page.getByRole('region', { name: 'Setup steps' })
  await expect(steps.getByRole('button', { name: 'Make current' })).toBeDisabled()
  await expect(steps.getByText(event.name + ' is judging. This unlocks when ' + event.name + ' closes.')).toBeVisible()
  await expect(steps.getByRole('button', { name: 'Start judging' })).toBeDisabled()
})

test('03 keeps the bar and tabs mounted and uses cached Teams on the second visit', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  await expect(page.getByRole('region', { name: 'Stage console' })).toBeVisible()
  const bar = await page.locator('.pr-shell-bar').elementHandle()
  const tabs = await organizerTabs(page).elementHandle()
  for (const [label, heading] of [['Teams', 'Teams'], ['Judges', 'Judges'], ['Results', 'Standings so far']] as const) {
    await organizerTabs(page).getByRole('link', { name: label, exact: true }).click()
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    expect(await bar?.evaluate(node => node === document.querySelector('.pr-shell-bar'))).toBe(true)
    expect(await tabs?.evaluate(node => node === document.querySelector('.pr-shell-tabs'))).toBe(true)
  }
  await page.route('**/api/organizer/setup/' + event.id, async route => {
    await new Promise(resolve => setTimeout(resolve, 800))
    await route.continue()
  })
  await organizerTabs(page).getByRole('link', { name: 'Teams', exact: true }).click()
  await expect(page.getByRole('table', { name: 'Registered teams' })).toBeVisible({ timeout: 700 })
  await expect(page.locator('[data-page="teams"]')).toHaveCount(0)
  await organizerTabs(page).getByRole('link', { name: 'Control room', exact: true }).click()
  await expect(page.getByRole('region', { name: 'Stage console' })).toBeVisible()
  expect(await bar?.evaluate(node => node === document.querySelector('.pr-shell-bar'))).toBe(true)
})

test('04 shows a delayed Teams skeleton inside the real shell', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.route('**/api/organizer/setup/' + event.id, async route => {
    await new Promise(resolve => setTimeout(resolve, 800))
    await route.continue()
  })
  await page.goto(organizerEventPath + '/teams')
  const loading = page.getByRole('main').locator('[data-page="teams"]')
  await expect(loading).toHaveAttribute('aria-busy', 'true')
  await expect(page.locator('.pr-shell-bar')).toBeVisible()
  await expect(page.getByRole('table', { name: 'Registered teams' })).toBeVisible()
  await expect(loading).toHaveCount(0)
})

test('05 keeps the stage in view after polls fail and recovers freshness', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  const stage = page.getByRole('region', { name: 'Stage console' })
  await expect(stage.getByRole('heading')).toContainText(presenter.name)
  await expect(page.getByText('Live · updated just now')).toBeVisible()
  await page.route(controlApi, route => route.abort())
  await expect(page.getByText(/Reconnecting · last update/)).toBeVisible({ timeout: 8_000 })
  await expect(page.getByText(/Connection lost. Showing data/)).toBeVisible()
  await expect(stage.getByRole('heading')).toContainText(presenter.name)
  await expect(stage.getByRole('button', { name: 'Bring ' + following.name + ' on stage' })).toBeDisabled()
  await expect(page.locator('[data-page="control"]')).toHaveCount(0)
  await page.unroute(controlApi)
  await expect(page.getByText('Live · updated just now')).toBeVisible({ timeout: 8_000 })
})

test('06 moves the stage and refreshes Who to chase after a ballot', async ({ page, context, playwright, sessions }) => {
  await makeBallotOwed()
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  const stage = page.getByRole('region', { name: 'Stage console' })
  await stage.getByRole('button', { name: 'Bring ' + following.name + ' on stage' }).click()
  await expect(stage.getByRole('heading')).toContainText(following.name)
  await stage.getByRole('button', { name: 'More stage actions' }).click()
  await stage.getByRole('menuitem', { name: /Clear stage/ }).click()
  await expect(stage.getByRole('heading', { name: 'Stage is clear' })).toBeVisible()
  await stage.getByRole('button', { name: 'Jump to…' }).click()
  const jump = page.getByRole('dialog', { name: 'Jump to a team' })
  await jump.getByRole('searchbox').fill(presenter.name)
  await expect(jump.getByRole('listitem')).toHaveCount(1)
  await jump.getByRole('button', { name: new RegExp(presenter.name) }).click()
  await expect(stage.getByRole('heading')).toContainText(presenter.name)
  const chase = page.getByRole('region', { name: 'Who to chase' })
  await expect(chase.getByRole('list', { name: 'Teams owed by ' + judgeName })).toContainText(owed.name)
  const judge = await playwright.request.newContext({ baseURL: origin, storageState: sessions.judge.state })
  try {
    await expect(await judge.put('/api/ballots/' + owed.id + '/submit', {
      headers: sessions.judge.headers, data: { scores: criteria.map(criterion => ({ criterionId: criterion.id, points: 4 })), remarks: '' },
    })).toBeOK()
    await expect(chase.getByText('Every judge is up to date')).toBeVisible({ timeout: 8_000 })
  } finally { await judge.dispose() }
})

test('07 opens a roster drawer, keeps source notes and saves team edits', async ({ page, context, sessions }) => {
  const notes = 'Imported contact notes from the original registration.'
  await withDatabase(async db => {
    await db.query('UPDATE "Team" SET "legacyMemberNotes"=$2 WHERE id=$1', [presenter.id, notes])
  })
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath + '/teams')
  await expect(page.getByText(/needs? review/i)).toHaveCount(0)
  await teamRow(page, presenter.name).getByRole('link', { name: presenter.name }).click()
  const drawer = page.getByRole('dialog', { name: presenter.name })
  await expect(drawer.getByText(notes)).toBeVisible()
  const writes: string[] = []
  page.on('request', request => {
    if (request.method() === 'PATCH' && request.url().endsWith('/teams/' + presenter.id)) {
      writes.push(request.postDataJSON().project)
    }
  })
  await drawer.getByRole('button', { name: 'Edit team details' }).click()
  const project = drawer.getByLabel('Project title')
  await expect(project).toBeEditable()
  await project.fill('Transit coordination')
  await drawer.getByRole('button', { name: 'Save team details' }).click()
  await expect(drawer).toHaveCount(0)
  await expect(teamRow(page, presenter.name)).toContainText('Transit coordination')
  expect(writes).toEqual(['Transit coordination'])
})

test('08 explains disabled judge removal and validates a password reset', async ({ page, context, sessions }) => {
  // A reset revokes sessions, so use the judge without a worker-scoped browser session.
  const resetJudge = judges[2]!.name
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath + '/judges')
  const row = teamRow(page, resetJudge)
  await openRowActions(row, resetJudge)
  await expect(row.getByRole('menuitem', { name: 'Remove' })).toHaveAttribute('aria-disabled', 'true')
  await expect(row.getByText('Has submitted ballots.')).toBeVisible()
  await row.getByRole('menuitem', { name: 'Reset password' }).click()
  const dialog = page.getByRole('dialog', { name: 'Reset password for ' + resetJudge })
  const field = dialog.getByLabel('New password', { exact: true })
  await field.fill('short')
  await dialog.getByRole('button', { name: 'Reset password', exact: true }).click()
  await expect(dialog.getByText(/at least 12 characters and at most 72 bytes/)).toBeVisible()
  await field.fill(fixturePassword + '-reset')
  await confirmAction(page, 'Reset password')
})

test('09 edits criterion wording with one lock note and no scale or order controls', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath + '/criteria')
  await expect(page.getByText(/Order and scale are locked/)).toHaveCount(1)
  await page.getByRole('button', { name: 'Edit wording of ' + criteria[0]!.name, exact: true }).click()
  const drawer = page.getByRole('dialog')
  await expect(drawer.getByRole('combobox')).toHaveCount(0)
  await expect(drawer.getByRole('button', { name: /^Move / })).toHaveCount(0)
  await drawer.getByLabel('Name', { exact: true }).fill('Problem and buyer evidence')
  await drawer.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Problem and buyer evidence' })).toBeVisible()
})

test('10 shows standings and waiting rows, then publishes final results with export', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath + '/results')
  await expect(page.getByRole('heading', { name: 'Standings so far' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Waiting for ballots' })).toContainText(presenter.name)
  await expect(page.getByRole('button', { name: 'Export CSV' })).toHaveCount(0)
  await organizerTabs(page).getByRole('link', { name: 'Control room' }).click()
  const close = page.getByRole('main').getByRole('button', { name: /^Close judging/ })
  await expect(close).toBeDisabled()
  await finishOutstandingBallots()
  await expect(close).toBeEnabled({ timeout: 8_000 })
  await close.click()
  await confirmAction(page, 'Close judging')
  await expect(page.getByRole('heading', { name: 'Final results' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export CSV' })).toBeEnabled()
})

test('11 scores an owed ballot with the keyboard and returns to the Desk', async ({ page, context, sessions }) => {
  await makeBallotOwed()
  await useAccount(context, sessions.judge)
  await page.goto('/judge')
  const strip = page.getByRole('region', { name: 'You still owe 1 ballot' })
  await strip.getByRole('link', { name: 'Score ' + owed.name }).click()
  await expect(page).toHaveURL('/judge/evaluate/' + owed.id)
  const groups = page.getByRole('radiogroup')
  await expect(groups).toHaveCount(criteria.length)
  for (const index of criteria.keys()) {
    const score = index % 5 + 1
    await page.keyboard.press(String(score))
    await expect(groups.nth(index).getByRole('radio', { name: new RegExp('^' + score + ' ') })).toBeChecked()
  }
  await reviewAndSubmit(page, owed.name)
  await expect(strip).toHaveCount(0)
})

test('12 scores from the phone dock without sideways scrolling', async ({ page, context, sessions }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await useAccount(context, sessions.judge)
  await page.goto('/judge/evaluate/' + presenter.id)
  const dock = page.locator('.pr-evaluation-action')
  await expect(dock).toBeInViewport()
  await expect(dock.getByRole('button')).toBeDisabled()
  const groups = page.getByRole('radiogroup')
  await expect(groups).toHaveCount(criteria.length)
  for (const group of await groups.all()) await group.getByRole('radio', { name: '4 Good' }).check()
  await expect(dock).toContainText('40 / 50')
  await expect(dock).toContainText('10 of 10 scored')
  await expect(dock).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await reviewAndSubmit(page, presenter.name)
})

test('13 filters judge teams, opens a brief and finds the waiting leaderboard action', async ({ page, context, sessions }) => {
  await makeBallotOwed()
  await useAccount(context, sessions.judge)
  await page.goto('/judge/teams?filter=scored')
  await expect(page.getByRole('button', { name: /^Scored / })).toHaveAttribute('aria-pressed', 'true')
  const roster = page.getByRole('list', { name: 'Teams in pitch order' })
  await expect(roster.getByRole('link', { name: presenter.name })).toHaveCount(0)
  await page.getByRole('button', { name: /^To score / }).click()
  await roster.getByRole('link', { name: presenter.name, exact: true }).click()
  await expect(page.getByRole('heading', { name: presenter.name })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Score this team' })).toHaveAttribute('href', '/judge/evaluate/' + presenter.id)
  await judgeTabs(page).getByRole('link', { name: 'Leaderboard' }).click()
  await expect(page.getByRole('region', { name: 'Waiting for ballots' }).getByRole('link', { name: 'Score ' + owed.name })).toBeVisible()
})

test('14 signs in as judge and organizer through the same credential field', async ({ page }) => {
  await signIn(page, judges[0]!)
  await expect(judgeTabs(page).getByRole('link', { name: 'Desk' })).toHaveAttribute('aria-current', 'page')
  await page.getByRole('button', { name: judgeName + ', Judge' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/sign-in')
  await signIn(page, organizer)
  await expect(organizerTabs(page).getByRole('link', { name: 'Control room' })).toHaveAttribute('aria-current', 'page')
})

test('15 captures every page at desktop, tablet and phone widths without horizontal overflow', async ({ page, context, sessions }) => {
  test.slow()
  const output = 'output/ux-overhaul/20'
  await addNextEvent()
  await withDatabase(async db => {
    await db.query('UPDATE "Team" SET registration=$2, "businessModel"=$3 WHERE id=$1', [presenter.id, sampleRegistration, sampleBusinessModel])
  })
  await page.goto('/sign-in')
  await expect(page.getByRole('heading', { name: 'Sign in', exact: true })).toBeVisible()
  await captureLayouts(page, 'sign-in', output)
  await useAccount(context, sessions.judge)
  for (const [path, heading, file] of [
    ['/judge', new RegExp(presenter.name), 'desk'],
    ['/judge/teams', 'Teams', 'judge-teams'],
    ['/judge/teams/' + presenter.id, presenter.name, 'brief'],
    ['/judge/evaluate/' + presenter.id, 'RIXON 26 scorecard', 'score'],
    ['/judge/leaderboard', 'Leaderboard', 'leaderboard'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('main').getByRole('heading', { name: heading, exact: true }).first()).toBeVisible()
    await captureLayouts(page, file, output)
  }
  await useAccount(context, sessions.organizer)
  for (const [path, heading, file] of [
    [events, 'Events', 'events'],
    [newSetup, 'Get ' + nextEvent.name + ' ready', 'setup'],
    [newSetup + '/judges', 'No judges yet', 'judges-empty'],
    [originalSetup, new RegExp(presenter.name), 'control'],
    [originalSetup + '/teams', 'Teams', 'teams'],
    [originalSetup + '/judges', 'Judges', 'judges'],
    [originalSetup + '/criteria', 'Criteria', 'criteria'],
    [originalSetup + '/results', 'Standings so far', 'standings'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('main').getByRole('heading', { name: heading, exact: true }).first()).toBeVisible()
    await captureLayouts(page, file, output)
  }
  await finishOutstandingBallots()
  await page.goto(originalSetup)
  await page.getByRole('button', { name: 'Close judging', exact: true }).click()
  await confirmAction(page, 'Close judging')
  await expect(page.getByRole('heading', { name: 'Final results' })).toBeVisible()
  await captureLayouts(page, 'final', output)
})
