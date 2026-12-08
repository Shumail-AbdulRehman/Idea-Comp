import type { Page } from '@playwright/test'
import {
  criteria, event, judges, nextEvent, organizerEventPath, presenter, sampleBusinessModel, sampleRegistration, teams,
} from './data'
import {
  addNextEvent, captureLayouts, confirmAction, expect, finishOutstandingBallots, openAccount, openRowActions, origin, preparePastEvent, rosterAction, session,
  submitCredentials, test, useAccount,
} from './fixtures'

const eventsPath = '/organizer/events'
const criteriaPath = organizerEventPath + '/criteria'
const teamsPath = organizerEventPath + '/teams'

function criterionRows(page: Page) {
  return page.getByRole('main').getByRole('list').getByRole('listitem')
}

function criterionTotals(page: Page) {
  return page.getByText(/Each judge gives up to/)
}

async function closeJudging(page: Page) {
  await page.goto(organizerEventPath)
  await page.getByRole('button', { name: 'Close judging', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Close judging', exact: true })
  await dialog.getByRole('button', { name: 'Close judging', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Final results' })).toBeVisible()
}

test('creates a new event with the RIXON criteria and opens its Setup checklist', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  await page.getByRole('button', { name: 'New event', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'New event', exact: true })
  await dialog.getByLabel('Event name', { exact: true }).fill(nextEvent.name)
  await dialog.getByLabel('Edition or track').fill(nextEvent.edition)
  await dialog.getByLabel('Judging criteria').selectOption(event.id)
  await dialog.getByRole('button', { name: 'Create event', exact: true }).click()

  await expect(page).toHaveURL(/\/organizer\/events\/[0-9a-f-]+$/)
  await expect(page.getByRole('heading', { name: 'Get ' + nextEvent.name + ' ready' })).toBeVisible()
  await page.getByRole('link', { name: 'Review criteria' }).click()
  await expect(page.getByRole('heading', { name: 'Criteria', exact: true })).toBeVisible()
  await expect(criterionRows(page)).toHaveCount(criteria.length)
  for (const [index, criterion] of criteria.entries()) {
    const row = criterionRows(page).nth(index)
    await expect(row.getByText(criterion.name, { exact: true })).toBeVisible()
    await expect(row.getByText(criterion.description, { exact: true })).toBeVisible()
    await expect(row.getByRole('group', { name: 'Scored 1 to 5', exact: true })).toBeVisible()
  }
})

test.describe('criteria setup', () => {
  test.use({ fixtureStatus: 'SETUP' })

  test('adds, rescales, reorders, and removes criteria while updating totals', async ({ page, context, sessions }) => {
    const added = 'Implementation readiness'
    await useAccount(context, sessions.organizer)
    await page.goto(criteriaPath)
    const totals = criterionTotals(page)
    await expect(totals).toContainText('Each judge gives up to 50')
    await page.getByRole('button', { name: 'Add criterion', exact: true }).click()
    const creation = page.getByRole('form', { name: 'New criterion', exact: true })
    await creation.getByLabel('Name', { exact: true }).fill(added)
    await creation.getByLabel('What judges look for').fill('Practical steps to launch the prototype.')
    await expect(creation.getByLabel('Highest score')).toHaveValue('5')
    await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click()
    await expect(totals).toContainText('11 criteria')
    await expect(totals).toContainText('Each judge gives up to 55')

    await page.getByRole('button', { name: 'Edit ' + added, exact: true }).click()
    const editor = page.getByRole('form', { name: 'Edit ' + added, exact: true })
    await editor.getByLabel('Highest score').selectOption('10')
    await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click()
    await expect(totals).toContainText('Each judge gives up to 60')
    await page.getByRole('button', { name: 'Edit ' + added, exact: true }).click()
    const reorder = page.getByRole('dialog', { name: 'Edit ' + added, exact: true })
    await reorder.getByRole('button', { name: 'Move up', exact: true }).click()
    await expect(reorder.getByText('Order 10 of 11')).toBeVisible()
    await reorder.getByRole('button', { name: 'Cancel', exact: true }).click()

    const rows = criterionRows(page)
    await expect(rows.nth(9)).toContainText(added)
    await page.reload()
    await expect(rows.nth(9)).toContainText(added)
    await expect(rows.nth(9).getByRole('group', { name: 'Scored 1 to 10' })).toBeVisible()
    await expect(rows.nth(10)).toContainText(criteria[9]!.name)
    await page.getByRole('button', { name: 'Edit ' + added, exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Remove', exact: true }).click()
    const removal = page.getByRole('dialog', { name: 'Remove ' + added + '?', exact: true })
    await removal.getByRole('button', { name: 'Remove criterion', exact: true }).click()
    await expect(rows.filter({ hasText: added })).toHaveCount(0)
    await expect(totals).toContainText('10 criteria')
    await expect(totals).toContainText('Each judge gives up to 50')
  })
})

test('blocks switching the current event during judging and allows it after closing', async ({ page, context, sessions }) => {
  await addNextEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  await expect(page.getByRole('region', { name: event.name, exact: true })).toContainText('Current event')
  const nextRoot = eventsPath + '/' + nextEvent.id
  await page.getByRole('table', { name: 'All events' }).getByRole('link', { name: nextEvent.name }).click()
  await expect(page).toHaveURL(nextRoot)
  const makeCurrent = page.getByRole('button', { name: 'Make current', exact: true })
  await expect(makeCurrent).toBeDisabled()
  await expect(page.getByText(event.name + ' is judging. This unlocks when ' + event.name + ' closes.')).toBeVisible()

  await finishOutstandingBallots()
  await closeJudging(page)
  await page.goto(nextRoot)
  await expect(makeCurrent).toBeEnabled()
  await makeCurrent.click()
  const dialog = page.getByRole('dialog', { name: 'Make ' + nextEvent.name + ' current?', exact: true })
  await dialog.getByRole('button', { name: 'Make current', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await page.goto(eventsPath)
  const current = page.getByRole('region', { name: nextEvent.name, exact: true })
  await expect(current).toContainText('Current event')
  await expect(current.getByRole('link', { name: 'Open setup' })).toHaveAttribute('href', nextRoot)
  await expect(page.getByRole('row', { name: new RegExp(event.name) })).toContainText('Closed')
})

test('shows the ended screen and withholds event data when a former judge signs in', async ({ page }) => {
  await preparePastEvent()
  await submitCredentials(page, judges[0]!)
  await expect(page.getByRole('heading', { name: 'This event has ended', exact: true })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Event', exact: true })).toContainText(event.name)
  await expect(page.getByRole('navigation', { name: 'Judge workspace' })).toHaveCount(0)
  await expect(page.getByText(presenter.name, { exact: true })).toHaveCount(0)
  for (const path of ['/api/judge/dashboard', '/api/judge/teams', '/api/standings', '/api/ballots/' + presenter.id]) {
    const response = await page.request.get(path)
    expect(response.status(), path).toBe(403)
    expect(await response.json()).toEqual({
      error: { code: 'EVENT_NOT_CURRENT', message: event.name + ' has ended. Thank you for judging.' },
    })
  }
  await page.getByRole('button', { name: 'Back to sign in' }).click()
  await expect(page).toHaveURL('/sign-in')
})

test.describe('mixed score scales', () => {
  test.use({ fixtureFirstCriterionMax: 10 })

  test('offers ten score targets and uses the true judge and team maxima in results', async ({ browser, page, context, sessions }) => {
    const team = teams[3]!
    const ballotPath = '/judge/evaluate/' + team.id
    const panel = [await openAccount(browser, sessions.judge), await openAccount(browser, sessions.observer),
      await browser.newContext({ baseURL: origin })]
    try {
      await session(panel[2]!.request, judges[2]!)
      for (const judge of panel) {
        const scorecard = await judge.newPage()
        await scorecard.goto(ballotPath)
        const wide = scorecard.getByRole('radiogroup', { name: criteria[0]!.name, exact: true })
        const targets = wide.getByRole('radio')
        await expect(targets).toHaveCount(10)
        for (const points of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
          await expect(targets.nth(points - 1)).toHaveAccessibleName(String(points))
        }
        await wide.getByRole('radio', { name: '10', exact: true }).check()
        for (const criterion of criteria.slice(1)) {
          await scorecard.getByRole('radiogroup', { name: criterion.name, exact: true })
            .getByRole('radio', { name: '5 Excellent', exact: true }).check()
        }
        await expect(scorecard.getByText('Total 55 of 55', { exact: true })).toBeVisible()
        await scorecard.getByRole('button', { name: 'Review and submit', exact: true }).click()
        const confirmation = scorecard.getByRole('dialog', { name: 'Submit ' + team.name + '?' })
        await expect(confirmation.getByText('55 / 55', { exact: true })).toBeVisible()
        await confirmation.getByRole('button', { name: 'Submit ballot', exact: true }).click()
        await expect(scorecard.getByText(/This ballot is final\./)).toBeVisible()
      }
    } finally {
      await Promise.all(panel.map(judge => judge.close()))
    }

    await useAccount(context, sessions.organizer)
    await finishOutstandingBallots()
    await closeJudging(page)
    await expect(page.getByText('Per-judge totals out of 55', { exact: true })).toBeVisible()
    const podium = page.getByRole('list', { name: 'Podium' }).getByRole('listitem').filter({ hasText: team.name })
    await expect(podium).toContainText('165 / 165')
    const result = page.getByRole('table', { name: 'Full standings' }).getByRole('row').filter({ hasText: team.name })
    await expect(result.getByRole('cell', { name: '55', exact: true })).toHaveCount(3)
    await expect(result.getByRole('cell', { name: '165', exact: true })).toBeVisible()
  })
})

test('adds, deactivates and reactivates a live team within one judge roster refresh each', async ({ browser, page, context, sessions }) => {
  const name = 'Team Harbor'
  await useAccount(context, sessions.organizer)
  await page.goto(teamsPath)
  const judge = await openAccount(browser, sessions.judge)
  try {
    const rosterPage = await judge.newPage()
    await rosterPage.goto('/judge/teams')
    const roster = rosterPage.getByRole('list', { name: 'Teams in pitch order' })
    await expect(roster.getByRole('listitem')).toHaveCount(teams.length)
    const judgeTeam = roster.getByRole('link', { name, exact: true })
    await expect(judgeTeam).toHaveCount(0)

    async function expectRosterRefresh(active: boolean) {
      const nextRead = rosterPage.waitForResponse(response =>
        new URL(response.url()).pathname === '/api/judge/teams' && response.ok(), { timeout: 6_000 })
      await rosterPage.bringToFront()
      const { teamSummaries } = await (await nextRead).json()
      expect(teamSummaries.some((team: { name: string }) => team.name === name)).toBe(active)
      await expect(judgeTeam).toHaveCount(active ? 1 : 0)
    }

    await page.bringToFront()
    await page.getByRole('button', { name: 'Add team', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Add team', exact: true })
    const form = dialog.getByRole('form', { name: 'New team', exact: true })
    for (const [label, value] of Object.entries({
      'Project title': name, 'Entry ID': '029', 'Team lead': 'Riley Quinn', 'Team size': '1',
      'Selected track': sampleRegistration.track, 'SAP ID / Reg No.': sampleRegistration.leadSap,
      'Lead email address': sampleRegistration.leadEmail, 'WhatsApp / Phone': sampleRegistration.leadPhone,
      'Degree program': sampleRegistration.degreeProgram, Semester: sampleRegistration.semester,
    })) await form.getByLabel(label, { exact: true }).fill(value)
    for (const [key, value] of Object.entries(sampleBusinessModel)) {
      await form.locator(`textarea[name="businessModel.${key}"]`).fill(value)
    }
    await dialog.getByRole('button', { name: 'Add team', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    const team = page.getByRole('row', { name, exact: true })
    await expect(team).toBeVisible()
    await expectRosterRefresh(true)

    await page.bringToFront()
    await rosterAction(team, name, 'Deactivate')
    await confirmAction(page, 'Deactivate')
    await expect(team.getByText('Inactive', { exact: true })).toBeVisible()
    await expectRosterRefresh(false)

    await page.bringToFront()
    await rosterAction(team, name, 'Activate')
    await confirmAction(page, 'Activate')
    await expect(team.getByText('Active', { exact: true })).toBeVisible()
    await expectRosterRefresh(true)
  } finally {
    await judge.close()
  }
})

test('offers deactivation instead of deleting a scored team and keeps its ballots', async ({ page, context, sessions }) => {
  const { name } = teams[0]!
  await useAccount(context, sessions.organizer)
  await page.goto(teamsPath)
  const row = page.getByRole('row', { name, exact: true })
  await openRowActions(row, name)
  await expect(row.getByRole('menuitem', { name: 'Delete', exact: true })).toHaveAttribute('aria-disabled', 'true')
  await expect(row.getByText('Has submitted ballots.')).toBeVisible()
  await row.getByRole('menuitem', { name: 'Deactivate', exact: true }).click()
  await confirmAction(page, 'Deactivate')
  await page.reload()
  await expect(row.getByText('Inactive', { exact: true })).toBeVisible()
  const { teams: roster } = await (await page.request.get('/api/organizer/setup/' + event.id)).json()
  expect(roster.find((team: { name: string }) => team.name === name).submittedBallots).toBe(3)
})

test('permanently deletes an unscored team while judging is open', async ({ page, context, sessions }) => {
  const { name } = teams[4]!
  await useAccount(context, sessions.organizer)
  await page.goto(teamsPath)
  const row = page.getByRole('row', { name, exact: true })
  await rosterAction(row, name, 'Delete')
  const dialog = page.getByRole('dialog', { name: 'Delete ' + name + '?', exact: true })
  await dialog.getByRole('button', { name: 'Delete team', exact: true }).click()
  await expect(row).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('table', { name: 'Registered teams' })).toBeVisible()
  await expect(row).toHaveCount(0)
})

test('edits criterion wording during judging with points and order locked', async ({ page, context, sessions }) => {
  const first = criteria[0]!
  const updated = { name: 'Problem and first market', description: 'Identify the buyer and the problem they need solved.' }
  await useAccount(context, sessions.organizer)
  await page.goto(criteriaPath)
  await expect(page.getByText(/Order and scale are locked/)).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Add criterion' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Move |^Remove / })).toHaveCount(0)
  await page.getByRole('button', { name: 'Edit wording of ' + first.name, exact: true }).click()
  const editor = page.getByRole('form', { name: 'Edit ' + first.name, exact: true })
  await expect(editor.getByLabel('Highest score')).toHaveCount(0)
  await editor.getByLabel('Name', { exact: true }).fill(updated.name)
  await editor.getByLabel('What judges look for').fill(updated.description)
  await page.getByRole('dialog').getByRole('button', { name: 'Save', exact: true }).click()
  const row = criterionRows(page).first()
  await expect(row).toContainText(updated.name)
  await page.reload()
  await expect(row).toContainText(updated.name)
  await expect(row).toContainText(updated.description)
  await expect(row.getByRole('group', { name: 'Scored 1 to 5', exact: true })).toBeVisible()
  await expect(criterionTotals(page)).toContainText('Each judge gives up to 50')
})

test('opens a past event from Events and keeps its roster read-only', async ({ page, context, sessions }) => {
  await preparePastEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  await page.getByRole('link', { name: event.name, exact: true }).click()
  await expect(page).toHaveURL(organizerEventPath + '/results')
  await expect(page.getByRole('heading', { name: 'Final results', level: 1, exact: true })).toBeVisible()
  await expect(page.getByRole('table', { name: 'Full standings' })).toBeVisible()
  const readOnly = page.getByText('Read only', { exact: true })
  await expect(readOnly).toBeVisible()

  await page.getByRole('navigation', { name: 'Event workspace' }).getByRole('link', { name: 'Teams', exact: true }).click()
  await expect(page).toHaveURL(teamsPath)
  await expect(readOnly).toBeVisible()
  await expect(page.getByRole('row', { name: presenter.name, exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /^(?:Add team|Import CSV|Activate |Deactivate |Edit |Delete )/ })).toHaveCount(0)
})

test('Events, Criteria, Teams and past results fit desktop, tablet and phone widths', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  const output = 'output/ux-overhaul/20/legacy/multi-event'

  for (const [path, heading, capture] of [
    [criteriaPath, 'Criteria', 'criteria'],
    [teamsPath, 'Teams', 'teams'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible()
    await captureLayouts(page, capture, output)
  }
  await preparePastEvent()
  await page.goto(eventsPath)
  await expect(page.getByRole('heading', { name: 'Events', exact: true })).toBeVisible()
  await captureLayouts(page, 'events', output)
  await page.getByRole('link', { name: event.name, exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Final results', level: 1, exact: true })).toBeVisible()
  await expect(page.getByText('Read only', { exact: true })).toBeVisible()
  await captureLayouts(page, 'past-event', output)
})
