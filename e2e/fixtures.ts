import { mkdir } from 'node:fs/promises'
import { expect, test as base } from '@playwright/test'
import type { APIRequestContext, Browser, BrowserContext, Locator, Page } from '@playwright/test'
import bcrypt from 'bcrypt'
import { Client } from 'pg'
import { ballots, criteria, event, judges, nextEvent, organizer, organizerEventPath, presenter, teams } from './data'
import type { Account } from './data'

export const origin = 'http://127.0.0.1:5198'
const password = process.env.PITCHRANK_E2E_FIXTURE_PASSWORD
if (!password) throw new Error('Missing isolated Playwright fixture credentials.')
export const fixturePassword: string = password

type Status = 'SETUP' | 'JUDGING'
type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>
type Access = { state: StorageState; headers: Record<string, string> }
type Sessions = { organizer: Access; judge: Access; observer: Access }
type TestOptions = { fixtureStatus: Status; fixtureFirstCriterionMax: number; resetFixture: void }
type WorkerFixtures = { sessions: Sessions & { passwordHash: string } }

export async function submitCredentials(page: Page, account: Account) {
  await page.goto('/sign-in')
  await expect(page.getByRole('button', { name: 'Judge 1', exact: true })).toHaveCount(0)
  await page.getByLabel('Judge ID or email').fill(account.identifier)
  await page.getByLabel('Password', { exact: true }).fill(fixturePassword)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
}

export async function signIn(page: Page, account: Account) {
  await submitCredentials(page, account)
  if (account.identifier === organizer.identifier) {
    await expect(page).toHaveURL(organizerEventPath)
    await expect(page.getByRole('navigation', { name: 'Event workspace' })
      .getByRole('link', { name: 'Control room', exact: true })).toHaveAttribute('aria-current', 'page')
  } else {
    await expect(page).toHaveURL('/judge')
    await expect(page.getByRole('link', { name: 'Desk', exact: true })).toHaveAttribute('aria-current', 'page')
  }
}

export function credentialRequest(request: APIRequestContext, account: Account) {
  return request.post('/api/session', { headers: { Origin: origin }, data: { identifier: account.identifier, password: fixturePassword } })
}

export async function session(request: APIRequestContext, account: Account) {
  const result = await credentialRequest(request, account)
  expect(result.status(), 'Credential sign-in status').toBe(200)
  const body = await result.json()
  return { Origin: origin, 'X-CSRF-Token': body.csrfToken as string }
}

export async function openAccount(browser: Browser, access: Access) {
  return browser.newContext({ baseURL: origin, storageState: access.state })
}

export async function useAccount(context: BrowserContext, access: Access) {
  await context.addCookies(access.state.cookies)
}

export async function withDatabase(work: (db: Client) => Promise<void>) {
  const connectionString = process.env.PITCHRANK_E2E_DATABASE_URL
  if (!connectionString || !/^\/[-\w]+_e2e$/.test(new URL(connectionString).pathname)) {
    throw new Error('Unsafe browser database target')
  }
  const db = new Client({ connectionString })
  await db.connect()
  try {
    const { rows } = await db.query<{ name: string }>('SELECT current_database() AS name')
    if (!/^[-\w]+_e2e$/.test(rows[0]?.name ?? '')) throw new Error('Unsafe browser database target')
    await work(db)
  } finally {
    await db.end()
  }
}

async function inTransaction(work: (db: Client) => Promise<void>) {
  await withDatabase(async db => {
    await db.query('BEGIN')
    try {
      await work(db)
      await db.query('COMMIT')
    } catch (error) {
      await db.query('ROLLBACK')
      throw error
    }
  })
}

async function setCompetition(status: Status, passwordHash: string, firstCriterionMax: number) {
  await inTransaction(async db => {
    // Audit rows are append-only. Clear the event tables together while preserving worker sessions.
    await db.query('TRUNCATE "AuditEvent", "Score", "Ballot", "JudgeAssignment", "Criterion", "Team", "Competition"')
    await db.query('DELETE FROM "User" WHERE NOT (id = ANY($1::uuid[]))', [[organizer.id, ...judges.map(judge => judge.id)]])
    await db.query('INSERT INTO "Competition" (id, slug, name, "isCurrent") VALUES ($1,$2,$3,true)', [event.id, event.slug, event.name])
    for (const account of [organizer, ...judges]) {
      await db.query(`INSERT INTO "User" (id,email,"loginId","displayName",role,"passwordHash")
        VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO UPDATE SET active=true, "passwordHash"=EXCLUDED."passwordHash"`, [
        account.id, account.email, account.loginId, account.name, account.role, passwordHash,
      ])
    }
    for (const judge of judges) await db.query(
      'INSERT INTO "JudgeAssignment" ("competitionId","judgeId",seat) VALUES ($1,$2,$3)', [event.id, judge.id, judge.seat],
    )
    for (const criterion of criteria) await db.query(`INSERT INTO "Criterion" (id,"competitionId",name,description,"displayOrder","maxPoints")
      VALUES ($1,$2,$3,$4,$5,$6)`, [
      criterion.id, event.id, criterion.name, criterion.description, criterion.displayOrder,
      criterion.displayOrder === 1 ? firstCriterionMax : 5,
    ])
    for (const team of teams) await db.query(`INSERT INTO "Team" (id,"competitionId",name,project,"pitchOrder",description,"teamLead",organization,members)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [
      team.id, event.id, team.name, team.project, team.pitchOrder, team.description, team.teamLead, team.organization, JSON.stringify(team.members),
    ])
    if (status === 'JUDGING') {
      for (const ballot of ballots) {
        await db.query(`INSERT INTO "Ballot" (id,"competitionId","judgeId","teamId",status,revision,"updatedAt","submittedAt")
          VALUES ($1,$2,$3,$4,'SUBMITTED',1,now(),now())`, [ballot.id, event.id, ballot.judgeId, ballot.teamId])
        for (const score of ballot.scores) await db.query(`INSERT INTO "Score" ("competitionId","ballotId","criterionId",points)
          VALUES ($1,$2,$3,$4)`, [event.id, ballot.id, score.id, score.points])
      }
      await db.query(`UPDATE "Competition" SET status='JUDGING', "currentTeamId"=$2, "startedAt"=now(), "completedAt"=NULL WHERE id=$1`, [event.id, presenter.id])
    }
  })
}

export async function addNextEvent() {
  await withDatabase(async db => {
    await db.query('INSERT INTO "Competition" (id,slug,name,edition) VALUES ($1,$2,$3,$4)',
      [nextEvent.id, nextEvent.slug, nextEvent.name, nextEvent.edition])
  })
}

export async function preparePastEvent() {
  await finishOutstandingBallots()
  await addNextEvent()
  await inTransaction(async db => {
    await db.query(`UPDATE "Competition" SET status='COMPLETED', "completedAt"=now(), "isCurrent"=false WHERE id=$1`, [event.id])
    await db.query('UPDATE "Competition" SET "isCurrent"=true WHERE id=$1', [nextEvent.id])
  })
}

export async function finishOutstandingBallots() {
  await withDatabase(async db => {
    await db.query(`INSERT INTO "Ballot" (id,"competitionId","judgeId","teamId",status,revision,"updatedAt","submittedAt")
      SELECT gen_random_uuid(),t."competitionId",j."judgeId",t.id,'SUBMITTED',1,now(),now()
      FROM "Team" t JOIN "JudgeAssignment" j ON t."competitionId"=j."competitionId"
      WHERE t."competitionId"=$1 ON CONFLICT ("competitionId","judgeId","teamId") DO NOTHING`, [event.id])
    await db.query(`INSERT INTO "Score" ("competitionId","ballotId","criterionId",points)
      SELECT b."competitionId",b.id,c.id,4 FROM "Ballot" b JOIN "Criterion" c ON c."competitionId"=b."competitionId"
      WHERE b."competitionId"=$1 ON CONFLICT ("ballotId","criterionId") DO NOTHING`, [event.id])
  })
}

export const test = base.extend<TestOptions, WorkerFixtures>({
  fixtureStatus: ['JUDGING', { option: true }],
  fixtureFirstCriterionMax: [5, { option: true }],
  sessions: [async ({ playwright }, use) => {
    const passwordHash = await bcrypt.hash(fixturePassword, 4)
    await setCompetition('JUDGING', passwordHash, 5)
    async function createAccess(account: Account) {
      const request = await playwright.request.newContext({ baseURL: origin })
      try {
        return { headers: await session(request, account), state: await request.storageState() }
      } finally {
        await request.dispose()
      }
    }
    const [organizerAccess, judge, observer] = await Promise.all([
      createAccess(organizer), createAccess(judges[0]!), createAccess(judges[1]!),
    ])
    await use({ organizer: organizerAccess, judge, observer, passwordHash })
  }, { scope: 'worker' }],
  resetFixture: [async ({ fixtureStatus, fixtureFirstCriterionMax, sessions }, use) => {
    await setCompetition(fixtureStatus, sessions.passwordHash, fixtureFirstCriterionMax)
    await use()
  }, { auto: true }],
})

export async function openRowActions(row: Locator, name: string) {
  const trigger = row.getByRole('button', { name: 'Actions for ' + name, exact: true })
  if (await trigger.getAttribute('aria-expanded') !== 'true') await trigger.click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
}

export async function openEvents(page: Page) {
  const switcher = page.locator('button.pr-shell-switcher')
  await switcher.click()
  await page.getByRole('menuitem', { name: 'All events', exact: true }).click()
  await expect(page).toHaveURL('/organizer/events')
}

export async function rosterAction(row: Locator, name: string, action: string) {
  await openRowActions(row, name)
  await row.getByRole('menuitem', { name: action, exact: true }).click()
}

export async function confirmAction(page: Page, action: string) {
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: action, exact: true }).click()
  await expect(dialog).toHaveCount(0)
}

export async function captureLayouts(page: Page, name: string, output = 'output/ux-overhaul/20/legacy/redesign') {
  await mkdir(output, { recursive: true })
  const original = page.viewportSize()
  try {
    for (const [width, height] of [[1440, 900], [1024, 768], [390, 844]] as const) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      const layout = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth,
      }))
      expect(layout.content, `${name} overflows at ${width} × ${height}`).toBeLessThanOrEqual(layout.viewport)
      await page.screenshot({ path: output + '/' + name + '-' + width + 'x' + height + '.png', animations: 'disabled' })
    }
  } finally {
    if (original) await page.setViewportSize(original)
  }
}

export { expect }
