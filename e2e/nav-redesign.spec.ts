import type { Page } from '@playwright/test'
import { event, nextEvent, organizer, organizerEventPath } from './data'
import { addNextEvent, captureLayouts, expect, preparePastEvent, signIn, test, useAccount } from './fixtures'

const eventsPath = '/organizer/events'
const nextEventPath = eventsPath + '/' + nextEvent.id
const otherEventTabs = ['Teams', 'Judges', 'Criteria', 'Results']

function globalNavigation(page: Page) {
  return page.getByRole('navigation', { name: 'Organizer workspace', exact: true })
}

function eventNavigation(page: Page) {
  return page.getByRole('navigation', { name: 'Event workspace', exact: true })
}

test('organizer sign-in opens the current control room with Events in the global bar', async ({ page }) => {
  await signIn(page, organizer)
  await expect(page.getByRole('heading', { name: 'Control room', level: 1, exact: true })).toBeVisible()
  const bar = page.getByRole('banner')
  await expect(bar.getByRole('link')).toHaveText(['PitchRank', 'Events'])
  await expect(bar.getByRole('link', { name: 'PitchRank' })).toHaveAttribute('href', eventsPath)
  const events = globalNavigation(page).getByRole('link', { name: 'Events', exact: true })
  await expect(events).toHaveAttribute('href', eventsPath)
  await expect(eventNavigation(page).getByRole('link')).toHaveText(['Control room', ...otherEventTabs])
  await expect(page.getByText('Current event', { exact: true })).toBeVisible()

  await bar.getByText(organizer.name, { exact: true }).click()
  await expect(bar.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(bar.getByRole('button', { name: 'Sign out', exact: true })).toBeHidden()
  await events.click()
  await expect(page).toHaveURL(eventsPath)
  await expect(events).toHaveAttribute('aria-current', 'page')
  await expect(eventNavigation(page)).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0)
})

test('opening a non-current Setup event shows its breadcrumb, four tabs and Make current', async ({ page, context, sessions }) => {
  await addNextEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  const openEvent = page.getByRole('link', { name: nextEvent.name, exact: true })
  await expect(openEvent).toHaveAttribute('href', nextEventPath)
  await openEvent.click()
  await expect(page).toHaveURL(nextEventPath + '/teams')
  const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' })
  await expect(breadcrumb).toHaveText('Events/' + nextEvent.name)
  await expect(breadcrumb.getByRole('link', { name: 'Events', exact: true })).toHaveAttribute('href', eventsPath)
  await expect(page.getByText(nextEvent.edition, { exact: true })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: /^Setup$/ })).toBeVisible()
  const tabs = eventNavigation(page)
  await expect(tabs.getByRole('link')).toHaveText(otherEventTabs)
  await expect(tabs.getByRole('link', { name: 'Teams', exact: true })).toHaveAttribute('aria-current', 'page')

  await page.getByRole('button', { name: 'Make current', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Make ' + nextEvent.name + ' current?' })
  await expect(dialog.getByRole('button', { name: 'Make current', exact: true })).toBeDisabled()
  await expect(dialog.getByText('Available once ' + event.name + ' is completed.', { exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Keep ' + event.name, exact: true }).click()
  await expect(dialog).toBeHidden()
})

test('opening a completed past event lands on Results with a read-only chip and four tabs', async ({ page, context, sessions }) => {
  await preparePastEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(eventsPath)
  await page.getByRole('link', { name: event.name, exact: true }).click()
  await expect(page).toHaveURL(organizerEventPath + '/results')
  await expect(page.getByRole('heading', { name: 'Results', level: 1, exact: true })).toBeVisible()
  await expect(page.getByText('Read only', { exact: true })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: /^Judging closed$/ })).toBeVisible()
  await expect(page.getByRole('note').filter({ hasText: 'Read only' })).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'Past event', exact: true })).toHaveCount(0)
  await expect(eventNavigation(page).getByRole('link')).toHaveText(otherEventTabs)
  await expect(eventNavigation(page).getByRole('link', { name: 'Results', exact: true })).toHaveAttribute('aria-current', 'page')
})

test('the Judges tab explains event-specific judge IDs and offers the first assignment', async ({ page, context, sessions }) => {
  await addNextEvent()
  await useAccount(context, sessions.organizer)
  await page.goto(nextEventPath)
  await eventNavigation(page).getByRole('link', { name: 'Judges', exact: true }).click()
  await expect(page).toHaveURL(nextEventPath + '/judges')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: 'Judges for ' + nextEvent.name, level: 1, exact: true })).toBeVisible()
  await expect(main.getByText("Each event has its own judges. Judge IDs from other events don't work here.", { exact: true })).toBeVisible()
  await expect(main.getByRole('heading', { name: 'No judges yet', exact: true })).toBeVisible()
  await expect(main.getByText('0 of 20 judges', { exact: true })).toBeVisible()
  const addJudge = main.getByRole('button', { name: 'Add judge', exact: true })
  await expect(addJudge).toHaveCount(1)
  await expect(addJudge).toBeEnabled()
})

test('organizer pages fit three viewport widths and only the event tabs scroll sideways on phones', async ({ page, context, sessions }) => {
  await useAccount(context, sessions.organizer)
  for (const [path, title, capture] of [
    [eventsPath, 'Events', 'events'],
    [organizerEventPath, 'Control room', 'control-room'],
    [organizerEventPath + '/teams', 'Teams', 'teams'],
    [organizerEventPath + '/judges', 'Judges for ' + event.name, 'judges'],
    [organizerEventPath + '/criteria', 'Criteria', 'criteria'],
    [organizerEventPath + '/results', 'Results', 'results'],
  ] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: title, level: 1, exact: true })).toBeVisible()
    await captureLayouts(page, capture, 'output/judge-panels/97/navigation')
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
