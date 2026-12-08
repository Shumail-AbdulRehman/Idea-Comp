import type { APIRequestContext, Page } from '@playwright/test'
import { setupSchema } from '@pitchrank/contracts/configuration'
import {
  criteria, event, nextEvent, organizerEventPath, presenter, sampleBusinessModel, sampleRegistration, setupApiPath,
} from './data'
import {
  addNextEvent, captureLayouts, expect, finishOutstandingBallots, fixturePassword, openRowActions, origin, session, test,
  useAccount, withDatabase,
} from './fixtures'

const eventsPath = '/organizer/events'
const lifecyclePath = '/api/organizer/presentation/lifecycle'
const additionalNames = ['Lina Chen', 'Omar Ruiz', 'Tess Morgan', 'Farah Ito', 'Nikhil Shah', 'Pilar Santos']

async function arrangePanel(empty = false) {
  await withDatabase(async db => {
    await db.query('DELETE FROM "JudgeAssignment" WHERE "competitionId" = $1', [event.id])
    if (empty) {
      await db.query('DELETE FROM "Criterion" WHERE "competitionId" = $1', [event.id])
      await db.query('DELETE FROM "Team" WHERE "competitionId" = $1', [event.id])
    } else {
      await db.query('DELETE FROM "Criterion" WHERE "competitionId" = $1 AND id <> $2', [event.id, criteria[0]!.id])
      await db.query('DELETE FROM "Team" WHERE "competitionId" = $1 AND id <> $2', [event.id, presenter.id])
    }
  })
}

async function addPanelist(request: APIRequestContext, headers: Record<string, string>, displayName: string) {
  const response = await request.post(setupApiPath + '/judges', {
    headers, data: { displayName, password: fixturePassword },
  })
  expect(response.status()).toBe(201)
  const judge = setupSchema.parse(await response.json()).judges.find(item => item.displayName === displayName)
  if (!judge?.loginId) throw new Error('The new fixture judge has no login ID')
  return { id: judge.id, identifier: judge.loginId, displayName }
}

async function beginFiveJudgeEvent(request: APIRequestContext, headers: Record<string, string>) {
  await arrangePanel()
  for (const name of additionalNames.slice(0, 5)) await addPanelist(request, headers, name)
  await expect(await request.post(lifecyclePath, { headers, data: { action: 'start' } })).toBeOK()
  await finishOutstandingBallots()
}

async function addPanelistFromPage(page: Page, name: string) {
  await page.goto(organizerEventPath + '/judges')
  await page.getByRole('button', { name: /^(Add judge|Add the first judge)$/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Add judge', exact: true })
  await dialog.getByLabel('Judge name', { exact: true }).fill(name)
  await dialog.getByLabel(/^Password/).fill(fixturePassword)
  await dialog.getByRole('button', { name: 'Add judge', exact: true }).click()
  const credentials = page.getByRole('dialog', { name: 'Share these with ' + name })
  await expect(credentials.getByText(fixturePassword, { exact: true })).toBeVisible()
  await credentials.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(page.getByRole('row', { name, exact: true })).toBeVisible()
}

function ballotProgress(page: Page) {
  return page.getByRole('region', { name: 'Ballots', exact: true })
}

test.describe('variable judge panels', () => {
  test.use({ fixtureStatus: 'SETUP' })

  test('opens judging after adding one judge, one team and one criterion', async ({ page, context, sessions }) => {
    await arrangePanel(true)
    await useAccount(context, sessions.organizer)
    const headers = sessions.organizer.headers
    expect((await page.request.post('/api/organizer/criteria/' + event.id, {
      headers, data: { name: 'Market evidence', maxPoints: 5 },
    })).status()).toBe(201)
    expect((await page.request.post(setupApiPath + '/teams', {
      headers, data: {
        name: 'Harbor Watch', project: 'A coastal flood alert', pitchOrder: 1, teamLead: 'Nico Palmer',
        registrationEntryId: '028', registration: { ...sampleRegistration, teamSize: 1 },
        businessModel: sampleBusinessModel, members: [],
      },
    })).status()).toBe(201)

    await addPanelistFromPage(page, additionalNames[0]!)
    await expect(page.getByText(/1 of 20 judges\./)).toBeVisible()
    await page.getByRole('link', { name: 'Setup', exact: true }).click()
    await page.getByRole('button', { name: 'Start judging', exact: true }).click()
    await page.getByRole('dialog', { name: 'Start judging', exact: true })
      .getByRole('button', { name: 'Start judging', exact: true }).click()
    await expect(page.getByRole('list', { name: 'Event stage: Judging' })).toBeVisible()
    await expect(ballotProgress(page).locator('.pr-control-tally')).toHaveText('0 of 1')
  })

  test('waits for a sixth judge added during judging', async ({ page, context, sessions }) => {
    await useAccount(context, sessions.organizer)
    const headers = sessions.organizer.headers
    await beginFiveJudgeEvent(page.request, headers)
    await page.goto(organizerEventPath)
    await expect(ballotProgress(page).getByRole('button', { name: 'Close judging' })).toBeEnabled()
    await addPanelistFromPage(page, additionalNames[5]!)
    await page.getByRole('link', { name: 'Control room', exact: true }).click()
    await expect(ballotProgress(page).locator('.pr-control-tally')).toHaveText('5 of 6')
    await expect(ballotProgress(page).getByRole('button', { name: 'Close judging' })).toBeDisabled()
    await expect(ballotProgress(page)).toContainText('1 ballot to go')
    const close = await page.request.post(lifecyclePath, { headers, data: { action: 'close' } })
    expect(close.status()).toBe(409)
    expect((await close.json()).error.code).toBe('BALLOTS_OUTSTANDING')
  })

  test('keeps a scored judge in the roster and explains why removal is blocked', async ({ page, context, sessions }) => {
    await useAccount(context, sessions.organizer)
    const headers = sessions.organizer.headers
    await beginFiveJudgeEvent(page.request, headers)
    const setup = setupSchema.parse(await (await page.request.get(setupApiPath)).json())
    const judge = setup.judges.find(item => item.displayName === additionalNames[0])!
    await page.goto(organizerEventPath + '/judges')
    const row = page.getByRole('row', { name: judge.displayName, exact: true })
    await openRowActions(row, judge.displayName)
    await expect(row.getByRole('menuitem', { name: 'Remove', exact: true })).toHaveAttribute('aria-disabled', 'true')
    await expect(row.getByText('Has submitted ballots.')).toBeVisible()
    const removed = await page.request.delete(setupApiPath + '/judges/' + judge.id, { headers })
    expect(removed.status()).toBe(409)
    expect((await removed.json()).error.code).toBe('JUDGE_HAS_SCORES')
    await expect(row).toBeVisible()
  })

  test('closes with all six ballots and shows their totals and rounded average', async ({ page, context, playwright, sessions }) => {
    await useAccount(context, sessions.organizer)
    const organizerHeaders = sessions.organizer.headers
    await beginFiveJudgeEvent(page.request, organizerHeaders)
    const newest = await addPanelist(page.request, organizerHeaders, additionalNames[5]!)
    const judge = await playwright.request.newContext({ baseURL: origin })
    try {
      const headers = await session(judge, newest)
      await expect(await judge.put('/api/ballots/' + presenter.id + '/submit', {
        headers, data: { scores: [{ criterionId: criteria[0]!.id, points: 2 }], remarks: '' },
      })).toBeOK()
    } finally {
      await judge.dispose()
    }

    await page.goto(organizerEventPath)
    await expect(ballotProgress(page).locator('.pr-control-tally')).toHaveText('6 of 6')
    await ballotProgress(page).getByRole('button', { name: 'Close judging' }).click()
    await page.getByRole('dialog', { name: 'Close judging', exact: true })
      .getByRole('button', { name: 'Close judging', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Final results' })).toBeVisible()
    const table = page.getByRole('table', { name: 'Full standings' })
    for (const name of additionalNames) await expect(table.getByRole('columnheader', { name, exact: true })).toBeVisible()
    await expect(table.getByRole('columnheader', { name: 'Avg / judge', exact: true })).toBeVisible()
    await expect(table.getByRole('row', { name: new RegExp(presenter.name) }).getByRole('cell'))
      .toHaveText(['1', '4', '4', '4', '4', '4', '2', '22', '3.7'])
    await expect(page.getByRole('list', { name: 'Podium' })).toContainText('3.7 average per judge')
  })

  test('keeps event switching and page actions reachable at every viewport', async ({ page, context, sessions }) => {
    await addNextEvent()
    await useAccount(context, sessions.organizer)
    for (const [path, label, capture] of [
      [eventsPath, 'New event', 'events'],
      [organizerEventPath, 'Start judging', 'setup'],
      [organizerEventPath + '/judges', 'Add judge', 'judges'],
      [organizerEventPath + '/teams', 'Add team', 'teams'],
      [organizerEventPath + '/criteria', 'Add criterion', 'criteria'],
    ] as const) {
      await page.goto(path)
      await expect(page.getByRole('main').getByRole('button', { name: label, exact: true })).toBeVisible()
      const switcher = page.locator('button.pr-shell-switcher')
      await expect(switcher).toBeVisible()
      expect((await switcher.boundingBox())!.height).toBeGreaterThanOrEqual(44)
      await captureLayouts(page, capture, 'output/ux-overhaul/20/legacy/placement')
    }

    await page.goto(eventsPath)
    const row = page.getByRole('row', { name: new RegExp(nextEvent.name) })
    await expect(row.getByRole('button', { name: 'Make current', exact: true })).toHaveCount(0)
    const box = (await row.boundingBox())!
    await row.click({ position: { x: box.width - 10, y: 10 } })
    await expect(page).toHaveURL(eventsPath + '/' + nextEvent.id)
    await page.getByRole('button', { name: 'Make current', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Make ' + nextEvent.name + ' current?' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Keep ' + event.name, exact: true }).click()
  })
})
