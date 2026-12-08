import type { Page } from '@playwright/test'
import { event, nextEvent, organizer, organizerEventPath, presenter } from './data'
import { addNextEvent, captureLayouts, expect, openEvents, preparePastEvent, signIn, test, useAccount } from './fixtures'

const eventsPath = '/organizer/events'
const nextEventPath = eventsPath + '/' + nextEvent.id
const otherEventTabs = ['Teams', 'Judges', 'Criteria', 'Results']

function eventNavigation(page: Page) {
  return page.getByRole('navigation', { name: 'Event workspace', exact: true })
}

test('organizer sign-in opens the current control room with an event switcher in the global bar', async ({ page }) => {
  await signIn(page, organizer)
  await expect(page.getByRole('heading', { name: new RegExp(presenter.name), level: 1 })).toBeVisible()
  const bar = page.locator('.pr-shell-bar')
  await expect(bar.getByRole('link', { name: 'PitchRank' })).toHaveAttribute('href', eventsPath)
  for (const label of ['Control room', ...otherEventTabs]) {
    await expect(eventNavigation(page).getByRole('link', { name: label, exact: true })).toBeVisible()
  }
  await expect(bar.getByRole('button', { name: event.name + ', Current event' })).toBeVisible()
  await bar.getByRole('button', { name: organizer.name + ', Admin' }).click()
  await expect(bar.getByRole('menuitem', { name: 'Sign out', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(bar.getByRole('menuitem', { name: 'Sign out', exact: true })).toHaveCount(0)
  await openEvents(page)
  await expect(eventNavigation(page)).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0)
})

test('opening a non-current event lands on Setup with its four tabs and the named switch lock', async ({ page, context, sessions }) => {
  await addNextEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  const openEvent = page.getByRole('row', { name: new RegExp(nextEvent.name) }).getByRole('link', { name: nextEvent.name, exact: true })
  await expect(openEvent).toHaveAttribute('href', nextEventPath)
  await openEvent.click()
  await expect(page).toHaveURL(nextEventPath)
  await expect(page.getByRole('heading', { name: 'Get ' + nextEvent.name + ' ready' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0)
  const tabs = eventNavigation(page)
  await expect(tabs.getByRole('link')).toHaveCount(4)
  await expect(tabs.getByRole('link', { name: 'Setup', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(tabs.getByRole('link', { name: 'Results', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Make current', exact: true })).toBeDisabled()
  await expect(page.getByText(event.name + ' is judging. This unlocks when ' + event.name + ' closes.')).toBeVisible()
})

test('opening a completed past event lands on Results with a read-only chip and four tabs', async ({ page, context, sessions }) => {
  await preparePastEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  await page.getByRole('link', { name: event.name, exact: true }).click()
  await expect(page).toHaveURL(organizerEventPath + '/results')
  await expect(page.getByRole('heading', { name: 'Final results', level: 1, exact: true })).toBeVisible()
  await expect(page.getByText('Read only', { exact: true })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Event stage: Closed' })).toBeVisible()
  await expect(page.getByRole('note').filter({ hasText: 'Read only' })).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Past event', exact: true })).toHaveCount(0)
  await expect(eventNavigation(page).getByRole('link')).toHaveCount(4)
  await expect(eventNavigation(page).getByRole('link', { name: 'Results', exact: true })).toHaveAttribute('aria-current', 'page')
})

test('the Judges tab explains event-specific judge IDs and offers the first assignment', async ({ page, context, sessions }) => {
  await addNextEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(nextEventPath)
  await eventNavigation(page).getByRole('link', { name: 'Judges', exact: true }).click()
  await expect(page).toHaveURL(nextEventPath + '/judges')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: 'Judges', level: 1, exact: true })).toBeVisible()
  await expect(main.getByText('0 of 20 judges. Sign-in IDs only work for ' + nextEvent.name + '.', { exact: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'No judges yet', exact: true })).toBeVisible()
  await expect(main.getByText('0 / 20', { exact: true })).toBeVisible()
  const addJudge = main.getByRole('button', { name: 'Add the first judge', exact: true })
  await expect(addJudge).toHaveCount(1)
  await expect(addJudge).toBeEnabled()
})

test('organizer pages fit three viewport widths and only the event tabs scroll sideways on phones', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  for (const [path, title, capture] of [
    [eventsPath, 'Events', 'events'],
    [organizerEventPath, new RegExp(presenter.name), 'control-room'],
    [organizerEventPath + '/teams', 'Teams', 'teams'],
    [organizerEventPath + '/judges', 'Judges', 'judges'],
    [organizerEventPath + '/criteria', 'Criteria', 'criteria'],
    [organizerEventPath + '/results', 'Standings so far', 'results'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: title, level: 1, exact: true })).toBeVisible()
    await captureLayouts(page, capture, 'output/ux-overhaul/20/legacy/navigation')
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(organizerEventPath)
  const tabs = eventNavigation(page)
  await expect(tabs.getByRole('link')).toHaveCount(5)
  const strip = await tabs.evaluate(element => {
    const links = Array.from(element.querySelectorAll('a'), link => link.getBoundingClientRect())
    return {
      visuallyScrollable: element.scrollWidth > element.clientWidth,
      scrollLeft: element.scrollLeft,
      singleRow: links.every(link => link.top === links[0]?.top),
      touchTargets: links.every(link => link.width >= 44 && link.height >= 44),
    }
  })
  expect(strip).toEqual({ visuallyScrollable: true, scrollLeft: 0, singleRow: true, touchTargets: true })
  const results = tabs.getByRole('link', { name: 'Results', exact: true })
  await results.focus()
  await expect.poll(() => tabs.evaluate(element => element.scrollLeft)).toBeGreaterThan(0)
  await results.press('Enter')
  await expect(page).toHaveURL(organizerEventPath + '/results')
  await expect(results).toHaveAttribute('aria-current', 'page')
  await expect.poll(() => results.evaluate(link => {
    const tab = link.getBoundingClientRect()
    const parent = link.parentElement?.getBoundingClientRect()
    return !!parent && tab.left >= parent.left - 1 && tab.right <= parent.right + 1
  })).toBe(true)
})
