import { sampleBusinessModel, sampleRegistration } from './data'
import { captureLayouts, expect, test, useAccount, withDatabase } from './fixtures'

test('creates an event with tracks, assigns a team and shows its renamed track after reload', async ({ page, context, sessions }) => {
  const eventName = 'Harbor Demo Day'
  const teamName = 'Tidal Monitor'
  await useAccount(context, sessions.organizer)
  await page.goto('/organizer/events')
  await page.getByRole('button', { name: 'New event', exact: true }).click()
  const creation = page.getByRole('dialog', { name: 'New event', exact: true })
  await creation.getByLabel('Event name', { exact: true }).fill(eventName)
  const trackName = creation.getByRole('textbox', { name: 'Tracks (optional)' })
  for (const track of ['Software', 'Hardware']) {
    await trackName.fill(track)
    await creation.getByRole('button', { name: 'Add track', exact: true }).click()
  }
  const output = 'output/playwright/event-tracks'
  await captureLayouts(page, 'new-event', output)
  await creation.getByRole('button', { name: 'Create event', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Get ' + eventName + ' ready' })).toBeVisible()
  const eventId = new URL(page.url()).pathname.split('/').at(-1)!
  await page.getByRole('navigation', { name: 'Event workspace' }).getByRole('link', { name: 'Teams', exact: true }).click()

  await page.getByRole('button', { name: 'Add team', exact: true }).click()
  const teamDialog = page.getByRole('dialog', { name: 'Add team', exact: true })
  const form = teamDialog.getByRole('form', { name: 'New team', exact: true })
  const selection = form.getByRole('combobox', { name: 'Selected track', exact: true })
  await expect(selection.getByRole('option')).toHaveText(['Choose a track', 'Software', 'Hardware'])
  await selection.selectOption('Software')
  await selection.scrollIntoViewIfNeeded()
  await captureLayouts(page, 'team-track', output)
  for (const [label, value] of Object.entries({
    'Project title': teamName, 'Entry ID': '001', 'Team lead': 'Riley Quinn', 'Team size': '1',
    'SAP ID / Reg No.': sampleRegistration.leadSap, 'Lead email address': sampleRegistration.leadEmail,
    'WhatsApp / Phone': sampleRegistration.leadPhone, 'Degree program': sampleRegistration.degreeProgram,
    Semester: sampleRegistration.semester,
  })) await form.getByLabel(label, { exact: true }).fill(value)
  for (const [key, value] of Object.entries(sampleBusinessModel)) {
    await form.locator(`textarea[name="businessModel.${key}"]`).fill(value)
  }
  await teamDialog.getByRole('button', { name: 'Add team', exact: true }).click()
  await expect(teamDialog).toHaveCount(0)
  const team = page.getByRole('row', { name: teamName, exact: true })
  await expect(team.getByRole('cell', { name: 'Software', exact: true })).toBeVisible()

  const secondTeamName = 'Current Mapper'
  const setupPath = '/api/organizer/setup/' + eventId
  const second = await page.request.post(setupPath + '/teams', {
    headers: sessions.organizer.headers,
    data: {
      name: secondTeamName, project: secondTeamName, teamLead: 'Morgan Hale', pitchOrder: 2, registrationEntryId: '002',
      registration: { ...sampleRegistration, teamSize: 1, track: 'Software' }, businessModel: sampleBusinessModel,
    },
  })
  expect(second.status()).toBe(201)
  await page.reload()
  await page.getByRole('button', { name: 'Manage tracks', exact: true }).click()
  const tracks = page.getByRole('dialog', { name: 'Event tracks', exact: true })
  const remove = tracks.getByRole('button', { name: 'Delete Software', exact: true })
  await expect(remove).toBeDisabled()
  await expect(remove).toHaveAccessibleDescription('Used by 2 teams. Move those teams to another track to delete this one.')
  const blocked = await page.request.patch(setupPath + '/tracks', {
    headers: sessions.organizer.headers, data: { action: 'delete', track: 'Software' },
  })
  expect(blocked.status()).toBe(409)
  expect(await blocked.json()).toMatchObject({
    error: { code: 'TRACK_IN_USE', message: expect.stringContaining('Move those teams to another track') },
  })
  await tracks.getByRole('button', { name: 'Rename Software', exact: true }).click()
  await tracks.getByRole('textbox', { name: 'Rename Software', exact: true }).fill('Applied Software')
  await tracks.getByRole('button', { name: 'Save name', exact: true }).click()
  const trackRows = tracks.getByRole('list', { name: 'Track order' }).getByRole('listitem')
  await expect(trackRows).toHaveCount(2)
  await expect(trackRows.nth(0).getByText('Applied Software', { exact: true })).toBeVisible()
  await expect(trackRows.nth(1).getByText('Hardware', { exact: true })).toBeVisible()
  await captureLayouts(page, 'manage-tracks', output)
  await tracks.getByRole('button', { name: 'Done', exact: true }).click()

  const renamedTrack = team.getByRole('cell', { name: 'Applied Software', exact: true })
  await expect(renamedTrack).toBeVisible()
  await page.reload()
  await expect(renamedTrack).toBeVisible()
  await expect(page.getByRole('row', { name: secondTeamName, exact: true })
    .getByRole('cell', { name: 'Applied Software', exact: true })).toBeVisible()
  await team.getByRole('link', { name: teamName, exact: true }).click()
  const profile = page.getByRole('dialog', { name: teamName, exact: true })
  await profile.getByRole('button', { name: 'Edit team details', exact: true }).click()
  await expect(profile.getByRole('combobox', { name: 'Selected track', exact: true })).toHaveValue('Applied Software')

  // PostgreSQL writes the same transaction ID into every row version updated by the rename.
  await withDatabase(async db => {
    const { rows } = await db.query<{ sameTransaction: boolean }>(`
      SELECT team.xmin = event.xmin AS "sameTransaction"
      FROM "Team" AS team JOIN "Competition" AS event ON event.id = team."competitionId"
      WHERE event.id = $1
    `, [eventId])
    expect(rows).toEqual([{ sameTransaction: true }, { sameTransaction: true }])
  })
})
