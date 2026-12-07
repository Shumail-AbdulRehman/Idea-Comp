import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { criteria, judges, organizerEventPath, presenter, resultsApiPath, teams } from './data'
import { captureLayouts, expect, finishOutstandingBallots, fixturePassword, openAccount, origin, test, useAccount } from './fixtures'

const [judge] = judges
const [first, second, , next, last] = teams
const ballotPath = '/judge/evaluate/' + presenter.id

function submitButton(page: Page) {
  return page.getByRole('button', { name: 'Submit ballot', exact: true })
}

async function submitBallot(page: Page) {
  await submitButton(page).click()
  await page.getByRole('dialog', { name: `Submit ballot for ${presenter.name}?` })
    .getByRole('button', { name: 'Submit ballot', exact: true }).click()
  await expect(page.getByText('This ballot is final.', { exact: false })).toBeVisible()
}

async function closeJudging(page: Page) {
  await page.getByRole('button', { name: 'Close judging', exact: true }).click()
  await page.getByRole('dialog', { name: 'Close judging' })
    .getByRole('button', { name: 'Close judging', exact: true }).click()
  await expect(page.getByRole('link', { name: 'View Results' })).toBeVisible()
}

test('sign-in gives the judge ID format on error and lands on the desk with correct credentials', async ({ page }) => {
  await page.goto('/sign-in')
  await page.getByLabel('Judge ID or email').fill(judge!.identifier)
  const password = page.getByLabel('Password', { exact: true })
  const signInButton = page.getByRole('button', { name: 'Sign in', exact: true })
  await password.fill('Wrong fixture password')
  await signInButton.click()
  await expect(page.getByRole('alert')).toHaveText(/That ID and password don't match\. A judge ID is PR- followed by 12 letters and numbers\./)
  await expect(page).toHaveURL('/sign-in')

  await password.fill(fixturePassword)
  await signInButton.click()
  await expect(page).toHaveURL('/judge')
  await expect(page.getByRole('heading', { name: presenter.name, exact: true })).toBeVisible()
})

test('the desk shows the presenter and links an owed team to its scorecard', async ({ page, playwright, sessions }) => {
  const organizerApi = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  try {
    const moved = await organizerApi.patch('/api/organizer/presentation/presenter', {
      headers: sessions.organizer.headers, data: { action: 'next' },
    })
    expect(moved.status()).toBe(200)
  } finally {
    await organizerApi.dispose()
  }
  await useAccount(page.context(), sessions.judge)
  await page.goto('/judge')
  const stage = page.getByRole('region', { name: next!.name })
  await expect(stage.getByText(`On stage · Pitch 04 of ${teams.length}`, { exact: true })).toBeVisible()
  await expect(stage.getByText(next!.project, { exact: true })).toBeVisible()
  await expect(stage.getByRole('timer')).toHaveCount(0)
  await expect(stage.getByText(/\b\d{1,2}:\d{2}\b|countdown|timer/i)).toHaveCount(0)

  const missed = page.getByRole('region', { name: 'You still owe 1 ballot' })
  await missed.getByRole('link', { name: `Score now: ${presenter.name}` }).click()
  await expect(page).toHaveURL(ballotPath)
  await expect(page.getByRole('heading', { name: 'RIXON 26 scorecard' })).toBeVisible()
})

test('keyboard scoring advances through all ten criteria and confirms an immutable ballot', async ({ page, context, sessions }) => {
  const picks = [1, 2, 3, 4, 5, 5, 4, 3, 2, 1]
  await useAccount(context, sessions.judge)
  await page.goto(ballotPath)
  const groups = page.getByRole('radiogroup')
  await expect(groups).toHaveCount(picks.length)
  await expect(submitButton(page)).toBeDisabled()

  for (const [index, points] of picks.entries()) {
    await page.keyboard.press(String(points))
    await expect(groups.nth(index).getByRole('radio', { name: new RegExp(`^${points} `) })).toBeChecked()
    if (index < picks.length - 1) {
      await expect(page.getByRole('group', { name: criteria[index + 1]!.name, exact: true })).toBeFocused()
      await expect(submitButton(page)).toBeDisabled()
    }
  }

  await expect(page.getByText('10 of 10 criteria scored', { exact: true })).toBeVisible()
  await expect(submitButton(page)).toBeEnabled()
  await submitButton(page).click()
  const dialog = page.getByRole('dialog', { name: `Submit ballot for ${presenter.name}?` })
  await expect(dialog.getByText('30 / 50', { exact: true })).toBeVisible()
  const review = dialog.getByRole('list', { name: 'Scores to submit' }).getByRole('listitem')
  await expect(review).toHaveCount(picks.length)
  for (const [index, points] of picks.entries()) {
    await expect(review.nth(index).getByText(criteria[index]!.name, { exact: true })).toBeVisible()
    await expect(review.nth(index).getByText(`${points} / 5`, { exact: true })).toBeVisible()
  }
  await dialog.getByRole('button', { name: 'Submit ballot', exact: true }).click()
  await expect(page.getByText('This ballot is final.', { exact: false })).toBeVisible()
  const readonlyRadios = page.getByRole('radio', { disabled: true })
  await expect(readonlyRadios).toHaveCount(50)
  await expect(submitButton(page)).toHaveCount(0)
})

test('unsent picks survive a reload and the local draft is cleared after submit', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.judge)
  await page.goto(ballotPath)
  const groups = page.getByRole('radiogroup')
  const firstPick = groups.first().getByRole('radio', { name: '5 Excellent' })
  await firstPick.check()
  await page.reload()
  await expect(firstPick).toBeChecked()
  await expect(page.getByText('1 of 10 criteria scored', { exact: true })).toBeVisible()
  const draftKeys = () => page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('pitchrank:unsent-scores:')))
  expect(await draftKeys()).toHaveLength(1)

  for (const group of await groups.all()) await group.getByRole('radio', { name: '5 Excellent' }).check()
  await submitBallot(page)
  await page.reload()
  await expect(firstPick).toBeChecked()
  await expect(firstPick).toBeDisabled()
  expect(await draftKeys()).toEqual([])
})

test('the Scored and To score filters work and the old evaluations URL redirects', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.judge)
  await page.goto('/judge')
  const nav = page.getByRole('navigation', { name: 'Judge workspace' })
  await nav.getByRole('link', { name: 'Teams', exact: true }).click()
  await expect(nav.getByRole('link', { name: 'My evaluations' })).toHaveCount(0)
  const roster = page.getByRole('list', { name: 'Teams in pitch order' })
  const scored = page.getByRole('button', { name: 'Scored 2', exact: true })
  const toScore = page.getByRole('button', { name: 'To score 3', exact: true })

  await scored.click()
  await expect(scored).toHaveAttribute('aria-pressed', 'true')
  await expect(roster.getByRole('listitem')).toHaveCount(2)
  await expect(roster.getByRole('link', { name: first!.name, exact: true })).toBeVisible()
  await expect(roster.getByRole('link', { name: presenter.name, exact: true })).toHaveCount(0)

  await toScore.click()
  await expect(toScore).toHaveAttribute('aria-pressed', 'true')
  await expect(roster.getByRole('listitem')).toHaveCount(3)
  await expect(roster.getByRole('link', { name: presenter.name, exact: true })).toBeVisible()
  await expect(roster.getByRole('link', { name: first!.name, exact: true })).toHaveCount(0)

  await page.goto('/judge/evaluations')
  await expect(page).toHaveURL('/judge/teams?filter=scored')
  await expect(scored).toHaveAttribute('aria-pressed', 'true')
  await expect(roster.getByRole('listitem')).toHaveCount(2)
})

test('team briefs open from Teams with a ballot action for the judge’s state', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.judge)
  await page.goto('/judge')
  await page.getByRole('navigation', { name: 'Judge workspace' }).getByRole('link', { name: 'Teams', exact: true }).click()
  const main = page.getByRole('main')
  for (const [team, action] of [[presenter, 'Score this pitch'], [first!, 'View your ballot']] as const) {
    await main.getByRole('link', { name: team.name, exact: true }).click()
    await expect(page).toHaveURL('/judge/teams/' + team.id)
    await expect(main.getByRole('heading', { name: team.name, exact: true })).toBeVisible()
    await expect(main.getByRole('link', { name: action })).toHaveAttribute('href', '/judge/evaluate/' + team.id)
    await main.getByRole('link', { name: 'Teams', exact: true }).click()
  }
})

test('leaderboard labels ties and awaiting reasons without exposing hidden scores', async ({ page, playwright, sessions }) => {
  await useAccount(page.context(), sessions.judge)
  await page.goto('/judge/leaderboard')
  const ranked = page.getByRole('list', { name: 'Ranked 2' })
  for (const team of [first!, second!]) {
    const row = ranked.getByRole('listitem').filter({ hasText: team.name })
    await expect(row.getByText('tied', { exact: true })).toBeVisible()
    await expect(row.getByText('142', { exact: true })).toBeVisible()
  }
  const awaiting = page.getByRole('list', { name: 'Awaiting ballots 3' })
  const stageTeam = awaiting.getByRole('listitem').filter({ hasText: presenter.name })
  await expect(stageTeam.getByText('On stage now', { exact: true })).toBeVisible()
  await expect(stageTeam.getByRole('img', { name: '2 of 3 ballots in' })).toBeVisible()
  await expect(awaiting.getByRole('listitem').filter({ hasText: last!.name })).toContainText('Not pitched yet')
  await expect(stageTeam.getByText(/\b(?:42|45|87)\b/)).toHaveCount(0)
  await expect(stageTeam.getByRole('button', { name: /judge scores/i })).toHaveCount(0)

  const response = await page.request.get('/api/standings')
  expect(response.status()).toBe(200)
  const result = await response.json()
  const unranked = result.teams.find((team: { id: string }) => team.id === presenter.id)
  expect(unranked).toMatchObject({ rank: null, total: null, submitted: 2 })
  expect(unranked.scores).toEqual([
    { judgeId: judge!.id, score: { state: 'PENDING' } },
    { judgeId: judges[1]!.id, score: { state: 'HIDDEN' } },
    { judgeId: judges[2]!.id, score: { state: 'HIDDEN' } },
  ])

  const organizerApi = await playwright.request.newContext({ baseURL: origin, storageState: sessions.organizer.state })
  try {
    const moved = await organizerApi.patch('/api/organizer/presentation/presenter', {
      headers: sessions.organizer.headers, data: { action: 'next' },
    })
    expect(moved.status()).toBe(200)
    await expect(stageTeam.getByRole('link', { name: 'Your ballot is missing' })).toHaveAttribute('href', ballotPath)
  } finally {
    await organizerApi.dispose()
  }
})

test('the control room advances the judge desk within one refresh and locks close until all ballots arrive', async ({ browser, page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  const close = page.getByRole('button', { name: 'Close judging', exact: true })
  await expect(close).toBeDisabled()
  await expect(page.getByRole('region', { name: 'Ballot progress', exact: true }))
    .toContainText('7 ballots are still missing.')
  const judgeContext = await openAccount(browser, sessions.observer)
  try {
    const desk = await judgeContext.newPage()
    await desk.goto('/judge')
    await expect(desk.getByRole('heading', { name: presenter.name, exact: true })).toBeVisible()
    const refreshed = desk.waitForResponse(async response => response.url().endsWith('/api/judge/dashboard') &&
      response.ok() && (await response.json()).presenter?.id === next!.id, { timeout: 6_000 })
    await Promise.all([refreshed, page.getByRole('button', { name: `Bring ${next!.name} on stage` }).click()])
    await expect(desk.getByRole('heading', { name: next!.name, exact: true })).toBeVisible()
    await expect(close).toBeDisabled()
    await finishOutstandingBallots()
    await expect(close).toBeEnabled()
  } finally {
    await judgeContext.close()
  }
})

test('closing unlocks Results, exports one row per team, and keeps the endpoint organizer-only', async ({ page, context, playwright, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  const nav = page.getByRole('navigation', { name: 'Event workspace' })
  await nav.getByRole('link', { name: 'Results', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Results appear when judging closes' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Export CSV' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Go to the control room' }).click()
  await finishOutstandingBallots()
  await closeJudging(page)
  await page.getByRole('link', { name: 'View Results' }).click()
  await expect(page.getByRole('heading', { name: 'Results', level: 1, exact: true })).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click(),
  ])
  try {
    expect(download.suggestedFilename()).toBe('RIXON-26-results.csv')
    const [header, ...rows] = (await readFile(await download.path(), 'utf8')).trim().split('\r\n')
    expect(header).toBe('"Rank","Pitch","Team","Project","Amira Reyes","Noah Chen","Leila Hassan","Total","Avg / judge","Percentage"')
    expect(rows).toHaveLength(teams.length)
    for (const team of teams) expect(rows.filter(row => row.includes(`,"${team.name}","${team.project}",`))).toHaveLength(1)
  } finally {
    await download.delete()
  }

  const judgeApi = await playwright.request.newContext({ baseURL: origin, storageState: sessions.observer.state })
  try {
    expect((await judgeApi.get(resultsApiPath)).status()).toBe(403)
  } finally {
    await judgeApi.dispose()
  }
})

test('the status chip reads Judging open during judging and Judging closed after closing', async ({ browser, page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  const judgeContext = await openAccount(browser, sessions.observer)
  try {
    const desk = await judgeContext.newPage()
    await desk.goto('/judge')
    const organizerStatus = page.getByRole('status').filter({ hasText: /^Judging (open|closed)$/ })
    const judgeStatus = desk.getByRole('banner').getByRole('status')
    await expect(organizerStatus).toHaveText('Judging open')
    await expect(judgeStatus).toHaveText('Judging open')
    await finishOutstandingBallots()
    await closeJudging(page)
    await expect(organizerStatus).toHaveText('Judging closed')
    await expect(judgeStatus).toHaveText('Judging closed')
  } finally {
    await judgeContext.close()
  }
})

test('all redesigned screens fit the desktop, tablet, and phone viewports', async ({ page, context, sessions }) => {
  await page.goto('/sign-in')
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible()
  await captureLayouts(page, 'sign-in')
  await useAccount(context, sessions.judge)

  for (const [path, title, capture] of [
    ['/judge', presenter.name, 'judge-desk'],
    [ballotPath, 'RIXON 26 scorecard', 'judge-scorecard'],
    ['/judge/leaderboard', 'Leaderboard', 'judge-leaderboard'],
    ['/judge/teams', 'Teams', 'judge-teams'],
    ['/judge/teams/' + presenter.id, presenter.name, 'judge-team-brief'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await captureLayouts(page, capture)
  }

  await useAccount(context, sessions.organizer)
  await page.goto(organizerEventPath)
  await expect(page.getByRole('region', { name: 'Stage console' })).toBeVisible()
  await captureLayouts(page, 'organizer-control-room')
  for (const [path, title, capture] of [
    [organizerEventPath + '/teams', 'Teams', 'organizer-teams'],
    [organizerEventPath + '/judges', 'Judges for RIXON 26', 'organizer-judges'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await captureLayouts(page, capture)
  }

  await finishOutstandingBallots()
  await page.goto(organizerEventPath)
  await closeJudging(page)
  await page.getByRole('link', { name: 'View Results' }).click()
  await expect(page.getByRole('heading', { name: 'Results', level: 1, exact: true })).toBeVisible()
  await captureLayouts(page, 'organizer-results')
})
