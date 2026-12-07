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
  await page.getByRole('button', { name: 'Add judge', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Add judge', exact: true })
  await dialog.getByLabel('Judge name', { exact: true }).fill(name)
  await dialog.getByLabel(/^Password/).fill(fixturePassword)
  await dialog.getByRole('button', { name: 'Add judge', exact: true }).click()
  await expect(dialog.getByRole('status')).toHaveText('Judge added.')
  await dialog.getByRole('button', { name: 'Close dialog' }).click()
  await expect(page.getByRole('row', { name, exact: true })).toBeVisible()
}

function ballotProgress(page: Page) {
  return page.getByRole('region', { name: 'Ballot progress', exact: true })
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
    await expect(page.getByText('1 of 20 judges', { exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'Control room', exact: true }).click()
    await page.getByRole('button', { name: 'Start judging', exact: true }).click()
    await page.getByRole('dialog', { name: 'Start judging', exact: true })
      .getByRole('button', { name: 'Start judging', exact: true }).click()
    await expect(page.getByRole('status').filter({ hasText: /^Judging open$/ })).toBeVisible()
    await expect(ballotProgress(page).getByRole('heading')).toHaveText('0 of 1 ballots in')
  })

  test('waits for a sixth judge added during judging', async ({ page, context, sessions }) => {
    await useAccount(context, sessions.organizer)
    const headers = sessions.organizer.headers
    await beginFiveJudgeEvent(page.request, headers)
    await page.goto(organizerEventPath)
    await expect(ballotProgress(page).getByRole('button', { name: 'Close judging' })).toBeEnabled()
    await addPanelistFromPage(page, additionalNames[5]!)
    await page.getByRole('link', { name: 'Control room', exact: true }).click()
    await expect(ballotProgress(page).getByRole('heading')).toHaveText('5 of 6 ballots in')
    await expect(ballotProgress(page).getByRole('button', { name: 'Close judging' })).toBeDisabled()
    await expect(ballotProgress(page)).toContainText('1 ballot is still missing.')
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
    await expect(row).toContainText('Submitted ballots prevent removal.')
    await openRowActions(row, judge.displayName)
    await expect(row.getByRole('button', { name: 'Remove judge', exact: true })).toHaveCount(0)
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
    await expect(ballotProgress(page).getByRole('heading')).toHaveText('6 of 6 ballots in')
    await ballotProgress(page).getByRole('button', { name: 'Close judging' }).click()
    await page.getByRole('dialog', { name: 'Close judging', exact: true })
      .getByRole('button', { name: 'Close judging', exact: true }).click()
    await page.getByRole('link', { name: 'View Results', exact: true }).click()
    const table = page.getByRole('table', { name: 'Full standings' })
    for (const name of additionalNames) await expect(table.getByRole('columnheader', { name, exact: true })).toBeVisible()
    await expect(table.getByRole('columnheader', { name: 'Avg / judge', exact: true })).toBeVisible()
    await expect(table.getByRole('row', { name: new RegExp(presenter.name) }).getByRole('cell'))
      .toHaveText(['1', '4', '4', '4', '4', '4', '2', '22', '3.7', '73.3'])
    await expect(page.getByRole('list', { name: 'Podium' })).toContainText('3.7 avg / judge')
  })

  test('aligns toolbar and page actions and keeps every layout within the viewport', async ({ page, context, sessions }) => {
    await addNextEvent()
    await useAccount(context, sessions.organizer)
    for (const [path, label, capture] of [
      [eventsPath, 'New event', 'events'],
      [organizerEventPath, 'Start judging', 'control-room'],
      [organizerEventPath + '/judges', 'Add judge', 'judges'],
      [organizerEventPath + '/teams', 'Add team', 'teams'],
      [organizerEventPath + '/criteria', 'Add criterion', 'criteria'],
    ] as const) {
      await page.goto(path)
      const main = page.getByRole('main')
      const title = main.getByRole('heading', { level: 1 })
      const action = main.getByRole('button', { name: label, exact: true })
      const events = page.getByRole('navigation', { name: 'Organizer workspace' })
        .getByRole('link', { name: 'Events', exact: true })
      await expect(events).toHaveClass(path === eventsPath ? /pr-button-primary/ : /pr-button-secondary/)
      await expect(events.locator('svg')).toBeVisible()

      for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]] as const) {
        await page.setViewportSize({ width, height })
        const headingBox = (await title.boundingBox())!
        const actionBox = (await action.boundingBox())!
        if (width === 390) {
          expect(actionBox.y).toBeGreaterThan(headingBox.y + headingBox.height)
          expect(actionBox.width).toBeCloseTo(headingBox.width, 0)
          expect((await events.boundingBox())!.height).toBeGreaterThanOrEqual(44)
        } else {
          expect(Math.abs(headingBox.y - actionBox.y)).toBeLessThanOrEqual(1)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
      await captureLayouts(page, capture, 'output/judge-panels/97/placement')
    }

    await page.goto(eventsPath)
    const rowLink = page.getByRole('link', { name: nextEvent.name, exact: true })
    const row = rowLink.locator('..').locator('..')
    await row.getByRole('button', { name: 'Make current', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Make ' + nextEvent.name + ' current?' })
    await expect(dialog).toBeVisible()
    await expect(page).toHaveURL(eventsPath)
    await dialog.getByRole('button', { name: 'Keep ' + event.name, exact: true }).click()
    const box = (await row.boundingBox())!
    await row.click({ position: { x: box.width - 10, y: 10 } })
    await expect(page).toHaveURL(eventsPath + '/' + nextEvent.id + '/teams')
  })
})
