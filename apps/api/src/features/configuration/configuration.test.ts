import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { describe, expect, it } from 'vitest'
import bcrypt from 'bcrypt'
import { judgeInput, setupSchema, teamInput } from '@pitchrank/contracts/configuration'
import { businessModelFields } from '@pitchrank/contracts/registration'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import type { CompetitionStatus, Prisma } from '../../generated/prisma/client'
import { createStorage } from '../../storage/client'
import { feature } from './routes'
import { assertSetup, reviewCsv } from './service'

describe('competition setup rules', () => {
  it('normalizes a quoted CSV and preserves explicit pitch order', () => {
    const members = [{ name: 'Jo', sap: '0012', email: 'JO@example.test' }, { name: 'Sam', sap: '0013', email: 'sam@example.test' }]
    const quoted = '"' + JSON.stringify(members).replaceAll('"', '""') + '"'
    const csv = 'name,project,pitchOrder,members\n"Team Cedar","Water, tested",2,' + quoted
    expect(reviewCsv(csv, [])).toMatchObject({ rows: [{ name: 'Team Cedar', project: 'Water, tested', pitchOrder: 2,
      members: [{ ...members[0], email: 'jo@example.test' }, members[1]] }], errors: [] })
  })

  it('reports malformed input and duplicate pitch order against the CSV row', () => {
    expect(reviewCsv('name,project,pitchOrder\nA,X,1\nB,Y,1', []).errors).toMatchObject([{ row: 3 }])
    expect(reviewCsv('name,project\nA,X', []).errors).toMatchObject([{ row: 1 }])
  })

  it('accepts a judge name and password and reserves identifier assignment for the server', () => {
    const credentials = { displayName: '  Amira  ', password: 'a-long-unique-password' }
    expect(judgeInput.parse(credentials)).toEqual({ ...credentials, displayName: 'Amira' })
    expect(judgeInput.safeParse({ ...credentials, loginId: 'PR-ABCDEF012345' }).success).toBe(false)
  })

  it('requires a name, SAP ID and valid email on every new member record', () => {
    const team = { name: 'Team Cedar', project: 'Water', pitchOrder: 2 }
    expect(teamInput.safeParse({ ...team, members: [{ name: 'Jo', sap: '', email: 'jo@example.test' }] }).success).toBe(false)
    expect(teamInput.safeParse({ ...team, members: [{ name: 'Jo', sap: '0012', email: 'invalid' }] }).success).toBe(false)
  })

  it('names the setup-only operation when judging has started', () => {
    expect(() => assertSetup('SETUP', 'CSV import')).not.toThrow()
    expect(() => assertSetup('JUDGING', 'CSV import')).toThrow('CSV import is locked after judging starts.')
  })
})

const databaseUrl = process.env.PITCHRANK_TEST_DATABASE_URL
const teamInputFor = (name: string, pitchOrder = 1, registrationEntryId = 'entry-1') => ({
  name, project: 'Water monitoring', pitchOrder, registrationEntryId, teamLead: 'Jo Rivera',
  registration: {
    track: 'Software', teamSize: 1, degreeProgram: 'Engineering', semester: '6',
    leadSap: '0012', leadEmail: 'jo@example.test', leadPhone: '555-0100',
  },
  businessModel: Object.fromEntries(businessModelFields.map(([key]) => [key, 'Team registration answer'])),
})
const judgeInputData = { displayName: 'Mira Chen', password: 'test-judge-password' }
const csv = 'name,project,pitchOrder\nTeam Rowan,Water audit,1'

type RosterRequest = (method: string, path: string, body?: unknown) => Promise<{ status: number; body: unknown }>

async function withRoster(
  status: CompetitionStatus,
  run: (db: Prisma.TransactionClient, eventId: string, request: RosterRequest) => Promise<void>,
) {
  const storage = createStorage(databaseUrl!)
  const rollback = new Error('Roll back roster test data')
  try {
    await storage.prisma.$transaction(async db => {
      const event = await db.competition.create({ data: { id: randomUUID(), slug: randomUUID(), name: 'Test event', status } })
      const organizer = await db.user.create({
        data: { email: randomUUID() + '@example.test', displayName: 'Organizer', role: 'ORGANIZER', passwordHash: 'unused' },
      })
      const app = createApp({
        config: readConfig({ NODE_ENV: 'test' }),
        features: [feature],
        requireSession: (_request, response, next) => {
          response.locals.session = { account: { id: organizer.id, displayName: organizer.displayName, role: organizer.role } }
          next()
        },
        storage: {
          ...storage,
          // Run the API against real constraints and keep each request's rollback isolated.
          async serializable(work) {
            await db.$executeRaw`SAVEPOINT roster_request`
            try {
              return await work(db)
            } catch (error) {
              await db.$executeRaw`ROLLBACK TO SAVEPOINT roster_request`
              throw error
            } finally {
              await db.$executeRaw`RELEASE SAVEPOINT roster_request`
            }
          },
        },
      })
      const server = createServer(app).listen(0, '127.0.0.1')
      await once(server, 'listening')
      const { port } = server.address() as AddressInfo
      try {
        await run(db, event.id, async (method, path, body) => {
          const response = await fetch(`http://127.0.0.1:${port}/api/organizer/setup${path}`, {
            method,
            headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
            body: body === undefined ? undefined : JSON.stringify(body),
          })
          return { status: response.status, body: await response.json() }
        })
      } finally {
        await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
      }
      throw rollback
    }, { isolationLevel: 'Serializable', timeout: 45_000 })
  } catch (error) {
    if (error !== rollback) throw error
  } finally {
    await storage.close()
  }
}

async function addJudge(db: Prisma.TransactionClient, competitionId: string, seat: number) {
  const judge = await db.user.create({ data: { displayName: 'A judge', role: 'JUDGE', passwordHash: 'unused' } })
  await db.judgeAssignment.create({ data: { competitionId, judgeId: judge.id, seat } })
  return judge.id
}

describe.skipIf(!databaseUrl)('event roster API', () => {
  it('accepts free-text tracks on create, edit and CSV import when the event has no track list', async () => {
    await withRoster('SETUP', async (_db, eventId, request) => {
      const path = '/' + eventId + '/teams'
      const first = teamInputFor('Free text track')
      const second = teamInputFor('No track', 2, 'entry-2')
      const { track, ...registration } = second.registration
      expect(await request('POST', path, first)).toMatchObject({
        status: 201, body: { competition: { tracks: [] }, teams: [{ registration: { track } }] },
      })
      const created = await request('POST', path, { ...second, registration })
      expect(created.status).toBe(201)
      const [, unassigned] = setupSchema.parse(created.body).teams
      expect(unassigned?.registration).toEqual(registration)
      const edited = await request('PATCH', path + '/' + unassigned!.id, { registration: { track: 'Clean Water' } })
      expect(edited.status).toBe(200)
      expect(setupSchema.parse(edited.body).teams[1]?.registration).toEqual({ ...registration, track: 'Clean Water' })

      const csvPath = '/' + eventId + '/csv'
      const freeTextCsv = 'name,project,pitchOrder,track\nTeam Cedar,Project,1,Community Health'
      expect(await request('POST', csvPath + '/preview', { csv: freeTextCsv })).toMatchObject({
        status: 200, body: { rows: [{ registration: { track: 'Community Health' } }], errors: [] },
      })
      expect(await request('POST', csvPath + '/import', { csv: freeTextCsv })).toMatchObject({
        status: 200, body: { teams: [{ registration: { track: 'Community Health' } }] },
      })
    })
  })

  it('rejects unknown tracks, stores the configured name and validates track edits', async () => {
    await withRoster('SETUP', async (db, eventId, request) => {
      await db.competition.update({ where: { id: eventId }, data: { tracks: ['Hardware', 'Software'] } })
      const path = '/' + eventId + '/teams'
      const input = teamInputFor('Team Cedar')
      const { track, ...registration } = input.registration
      expect(await request('POST', path, { ...input, registration })).toMatchObject({
        status: 400, body: { error: { code: 'TRACK_REQUIRED' } },
      })
      expect(await request('POST', path, { ...input, registration: { ...registration, track: 'Health' } })).toMatchObject({
        status: 400, body: { error: { code: 'UNKNOWN_TRACK', message: expect.stringContaining('Health') } },
      })
      const created = await request('POST', path, { ...input, registration: { ...registration, track: ' software ' } })
      expect(created.status).toBe(201)
      const [team] = setupSchema.parse(created.body).teams
      expect(team?.registration).toEqual({ ...registration, track })
      const editPath = path + '/' + team!.id
      expect(await request('PATCH', editPath, { registration: { track: 'Health' } })).toMatchObject({
        status: 400, body: { error: { code: 'UNKNOWN_TRACK', message: expect.stringContaining('Health') } },
      })
      expect(setupSchema.parse((await request('GET', '/' + eventId)).body).teams)
        .toEqual([team])
      expect(await request('PATCH', editPath, { registration: { track: 'hardware' } })).toMatchObject({
        status: 200, body: { teams: [{ registration: { ...registration, track: 'Hardware' } }] },
      })
      expect(await request('PATCH', editPath, { registration: { ...registration, semester: '7' } })).toMatchObject({
        status: 200, body: { teams: [{ registration: { ...registration, semester: '7', track: 'Hardware' } }] },
      })
    })
  })

  it('adds and reorders tracks, renames legacy assignments and protects in-use tracks', async () => {
    await withRoster('JUDGING', async (db, eventId, request) => {
      const path = '/' + eventId + '/tracks'
      expect(await request('PATCH', path, { action: 'add', name: ' Software ' })).toMatchObject({
        status: 200, body: { competition: { tracks: ['Software'] } },
      })
      expect(await request('PATCH', path, { action: 'add', name: 'software' })).toMatchObject({
        status: 400, body: { error: { code: 'INVALID_EVENT_TRACKS' } },
      })
      const change = await request('PATCH', path, { action: 'add', name: 'Hardware' })
      expect(setupSchema.parse(change.body).competition.tracks).toEqual(['Software', 'Hardware'])
      expect(await request('PATCH', path, { action: 'reorder', tracks: ['Hardware'] })).toMatchObject({
        status: 409, body: { error: { code: 'TRACKS_CHANGED' } },
      })
      const reordered = await request('PATCH', path, { action: 'reorder', tracks: ['Hardware', 'Software'] })
      expect(setupSchema.parse(reordered.body).competition.tracks).toEqual(['Hardware', 'Software'])

      const otherEvent = await db.competition.create({ data: { id: randomUUID(), slug: randomUUID(), name: 'Other event', tracks: ['Software'] } })
      const team = { name: 'Legacy team', project: 'Project', pitchOrder: 1, active: false,
        registration: { ...teamInputFor('Legacy team').registration, track: ' software ' } }
      await db.team.create({ data: { ...team, competitionId: eventId } })
      const currentTeam = { ...team, name: 'Current team', pitchOrder: 2, active: true,
        registration: { ...team.registration, track: 'Software' } }
      await db.team.create({ data: { ...currentTeam, competitionId: eventId } })
      const otherTeam = await db.team.create({ data: { ...team, competitionId: otherEvent.id } })
      expect(await request('PATCH', path, { action: 'delete', track: 'Software' })).toEqual({
        status: 409, body: { error: {
          code: 'TRACK_IN_USE', message: 'This track is assigned to teams. Move those teams to another track before deleting it.',
        } },
      })

      const renamed = await request('PATCH', path, { action: 'rename', track: 'Software', name: ' Digital ' })
      expect(renamed).toMatchObject({
        status: 200, body: { competition: { tracks: ['Hardware', 'Digital'] },
          teams: [{ registration: { ...team.registration, track: 'Digital' } },
            { registration: { ...currentTeam.registration, track: 'Digital' } }] },
      })
      expect(await db.team.findUnique({ where: { id: otherTeam.id } })).toMatchObject({ registration: team.registration })
      expect(await request('PATCH', path, { action: 'delete', track: 'Hardware' })).toMatchObject({
        status: 200, body: { competition: { tracks: ['Digital'] } },
      })
    })
  })

  it('flags unknown CSV tracks without replacing the roster and imports valid tracks by their configured name', async () => {
    await withRoster('SETUP', async (db, eventId, request) => {
      await db.competition.update({ where: { id: eventId }, data: { tracks: ['Software'] } })
      await db.team.create({ data: { competitionId: eventId, name: 'Existing team', project: 'Project', pitchOrder: 1 } })
      const path = '/' + eventId + '/csv'
      const valid = 'name,project,pitchOrder,track\nTeam Cedar,Project,1, software '
      const mixed = valid + '\nTeam Rowan,Project,2,Hardware'
      expect(await request('POST', path + '/preview', { csv: mixed })).toMatchObject({
        status: 200, body: { rows: [{ name: 'Team Cedar', registration: { track: 'Software' } }],
          errors: [{ row: 3, message: expect.stringContaining('Hardware') }] },
      })
      expect(await request('POST', path + '/import', { csv: mixed })).toMatchObject({
        status: 400, body: { error: { code: 'INVALID_CSV' } },
      })
      expect(await db.team.findMany({ where: { competitionId: eventId }, select: { name: true } }))
        .toEqual([{ name: 'Existing team' }])
      expect(await request('POST', path + '/import', { csv: valid })).toMatchObject({
        status: 200, body: { teams: [{ name: 'Team Cedar', registration: { track: 'Software' } }] },
      })
    })
  })

  it('adds, edits, deactivates and reactivates a team while judging, clearing its stage on deactivation', async () => {
    await withRoster('JUDGING', async (db, eventId, request) => {
      const created = await request('POST', `/${eventId}/teams`, teamInputFor('Team Cedar'))
      expect(created.status).toBe(201)
      const [team] = setupSchema.parse(created.body).teams
      expect(team).toMatchObject({ name: 'Team Cedar', pitchOrder: 1, active: true, submittedBallots: 0 })
      const teamId = team!.id
      await db.competition.update({ where: { id: eventId }, data: { currentTeamId: teamId } })

      const path = `/${eventId}/teams/${teamId}`
      const changed = await request('PATCH', path, { pitchOrder: 6, registrationEntryId: 'entry-6' })
      expect(changed.status).toBe(200)
      expect(setupSchema.parse(changed.body).teams).toMatchObject([{ pitchOrder: 6, registrationEntryId: 'entry-6' }])
      const mismatch = await request('PATCH', path, { registration: { ...teamInputFor('Team Cedar').registration, teamSize: 2 } })
      expect(mismatch).toMatchObject({ status: 400, body: { error: { code: 'TEAM_SIZE_MISMATCH' } } })

      const paused = await request('PATCH', path, { active: false })
      expect(paused.status).toBe(200)
      expect(setupSchema.parse(paused.body).teams).toMatchObject([{ active: false }])
      expect(await db.competition.findUnique({ where: { id: eventId } })).toMatchObject({ currentTeamId: null })
      expect((await request('PATCH', path, { active: false })).status).toBe(200)
      const restored = await request('PATCH', path, { active: true })
      expect(restored.status).toBe(200)
      expect(setupSchema.parse(restored.body).teams).toMatchObject([{ active: true }])
      const audits = await db.auditEvent.findMany({ where: { competitionId: eventId, reference: teamId } })
      expect(audits.map(audit => audit.operation).sort()).toEqual([
        'ACTIVATE_TEAM', 'ADD_TEAM', 'DEACTIVATE_TEAM', 'EDIT_TEAM', 'EDIT_TEAM', 'EDIT_TEAM', 'EDIT_TEAM',
      ])
    })
  })

  it('counts submitted ballots, protects a scored team and deletes a staged team with only a draft', async () => {
    await withRoster('JUDGING', async (db, eventId, request) => {
      const scored = await db.team.create({ data: { competitionId: eventId, name: 'Scored team', project: 'Project', pitchOrder: 1 } })
      const draft = await db.team.create({ data: { competitionId: eventId, name: 'Draft team', project: 'Project', pitchOrder: 2 } })
      const judgeId = await addJudge(db, eventId, 1)
      await db.ballot.createMany({ data: [
        { competitionId: eventId, judgeId, teamId: scored.id, status: 'SUBMITTED', submittedAt: new Date() },
        { competitionId: eventId, judgeId, teamId: draft.id, status: 'DRAFT' },
      ] })
      await db.competition.update({ where: { id: eventId }, data: { currentTeamId: scored.id } })
      const opened = await request('GET', `/${eventId}`)
      expect(opened.status).toBe(200)
      expect(setupSchema.parse(opened.body).teams).toMatchObject([
        { id: scored.id, submittedBallots: 1 }, { id: draft.id, submittedBallots: 0 },
      ])
      expect(await request('DELETE', `/${eventId}/teams/${scored.id}`)).toEqual({
        status: 409, body: { error: { code: 'TEAM_HAS_SCORES', message: 'Judges have submitted scores for Scored team. Deactivate it instead.' } },
      })
      expect(await db.team.findUnique({ where: { id: scored.id } })).not.toBeNull()
      expect(await db.competition.findUnique({ where: { id: eventId } })).toMatchObject({ currentTeamId: scored.id })

      await db.competition.update({ where: { id: eventId }, data: { currentTeamId: draft.id } })
      const removed = await request('DELETE', `/${eventId}/teams/${draft.id}`)
      expect(removed.status).toBe(200)
      expect(setupSchema.parse(removed.body).teams).toMatchObject([{ id: scored.id, submittedBallots: 1 }])
      expect(await db.team.findUnique({ where: { id: draft.id } })).toBeNull()
      expect(await db.competition.findUnique({ where: { id: eventId } })).toMatchObject({ currentTeamId: null })
      expect(await db.ballot.count({ where: { competitionId: eventId, status: 'SUBMITTED' } })).toBe(1)
    })
  })

  it('rejects every completed event write and keeps the setup view readable', async () => {
    await withRoster('COMPLETED', async (db, eventId, request) => {
      const id = randomUUID()
      const tracks = ['Software', 'Hardware']
      await db.competition.update({ where: { id: eventId }, data: { tracks } })
      const mutations = [
        ['PATCH', '/branding', { name: 'New name', logoUrl: '' }],
        ['PATCH', '/tracks', { action: 'add', name: 'Health' }],
        ['PATCH', '/tracks', { action: 'rename', track: 'Software', name: 'Digital' }],
        ['PATCH', '/tracks', { action: 'reorder', tracks: ['Hardware', 'Software'] }],
        ['PATCH', '/tracks', { action: 'delete', track: 'Hardware' }],
        ['POST', '/teams', teamInputFor('Team Cedar')],
        ['PATCH', `/teams/${id}`, { active: false }],
        ['DELETE', `/teams/${id}`],
        ['POST', '/csv/preview', { csv }],
        ['POST', '/csv/import', { csv: 'Malformed CSV' }],
        ['POST', '/judges', judgeInputData],
        ['PATCH', `/judges/${id}`, { active: false }],
        ['DELETE', `/judges/${id}`],
      ] as const
      for (const [method, path, body] of mutations) {
        expect(await request(method, `/${eventId}${path}`, body), `${method} ${path}`).toMatchObject({
          status: 409, body: { error: { code: 'EVENT_COMPLETED' } },
        })
      }
      const opened = await request('GET', `/${eventId}`)
      expect(opened.status).toBe(200)
      expect(setupSchema.parse(opened.body).competition).toMatchObject({ id: eventId, status: 'COMPLETED', name: 'Test event', tracks })
    })
  })

  it('keeps CSV preview and import locked after judging starts', async () => {
    await withRoster('JUDGING', async (_db, eventId, request) => {
      const setupOnly = [
        ['POST', '/csv/preview', 'CSV preview', { csv }],
        ['POST', '/csv/import', 'CSV import', { csv }],
      ] as const
      for (const [method, path, action, body] of setupOnly) {
        expect(await request(method, `/${eventId}${path}`, body)).toEqual({
          status: 409, body: { error: { code: 'CONFIGURATION_LOCKED', message: `${action} is locked after judging starts.` } },
        })
      }
    })
  })

  it('allocates the 20 seats, refuses another judge and reuses the lowest free seat', { timeout: 45_000 }, async () => {
    await withRoster('SETUP', async (_db, eventId, request) => {
      const path = `/${eventId}/judges`
      let judgeToRemove: string | undefined
      for (let seat = 1; seat <= 20; seat++) {
        const response = await request('POST', path, { ...judgeInputData, displayName: `Panelist ${seat}` })
        expect(response.status).toBe(201)
        const judges = setupSchema.parse(response.body).judges
        expect(judges).toHaveLength(seat)
        expect(judges.at(-1)).toMatchObject({ seat, displayName: `Panelist ${seat}` })
        if (seat === 4) judgeToRemove = judges.at(-1)!.id
      }
      expect(await request('POST', path, judgeInputData)).toEqual({
        status: 409, body: { error: { code: 'PANEL_FULL', message: 'This event already has 20 judges.' } },
      })
      expect((await request('DELETE', `${path}/${judgeToRemove}`)).status).toBe(200)
      const replacement = await request('POST', path, { ...judgeInputData, displayName: 'Replacement' })
      expect(replacement.status).toBe(201)
      expect(setupSchema.parse(replacement.body).judges[3]).toMatchObject({ seat: 4, displayName: 'Replacement' })
    })
  })

  it('adds judges during judging and removes only judges without submitted ballots', async () => {
    await withRoster('JUDGING', async (db, eventId, request) => {
      const team = await db.team.create({ data: { competitionId: eventId, name: 'Team', project: 'Project', pitchOrder: 1, active: false } })
      const submittedJudge = await addJudge(db, eventId, 1)
      const path = `/${eventId}/judges`
      const added = await request('POST', path, judgeInputData)
      expect(added.status).toBe(201)
      const [first, second] = setupSchema.parse(added.body).judges
      expect(first?.id).toBe(submittedJudge)
      expect(second).toMatchObject({ seat: 2, submittedBallots: 0, activeTeamBallots: 0 })
      await db.ballot.createMany({ data: [
        { competitionId: eventId, judgeId: submittedJudge, teamId: team.id, status: 'SUBMITTED', submittedAt: new Date() },
        { competitionId: eventId, judgeId: second!.id, teamId: team.id, status: 'DRAFT' },
      ] })
      const current = await request('GET', `/${eventId}`)
      expect(setupSchema.parse(current.body).judges[0]).toMatchObject({ submittedBallots: 1, activeTeamBallots: 0 })
      expect(await request('DELETE', `${path}/${submittedJudge}`)).toMatchObject({
        status: 409, body: { error: { code: 'JUDGE_HAS_SCORES' } },
      })
      expect((await request('DELETE', `${path}/${second!.id}`)).status).toBe(200)
      expect(await db.ballot.count({ where: { competitionId: eventId, judgeId: second!.id } })).toBe(0)
      expect(await db.ballot.count({ where: { competitionId: eventId, judgeId: submittedJudge } })).toBe(1)
    })
  })

  it('regenerates the judge ID without changing the password and revokes sessions', async () => {
    await withRoster('JUDGING', async (db, eventId, request) => {
      const judgeId = await addJudge(db, eventId, 1)
      const oldId = 'PR-0123456789AB'
      await db.user.update({ where: { id: judgeId }, data: { loginId: oldId } })
      const session = await db.session.create({
        data: { userId: judgeId, csrfTokenHash: 'unused', expiresAt: new Date(Date.now() + 60_000) },
      })
      const response = await request('PATCH', `/${eventId}/judges/${judgeId}`, { regenerateLoginId: true })
      expect(response.status).toBe(200)
      const [judge] = setupSchema.parse(response.body).judges
      expect(judge?.loginId).toMatch(/^PR-[0-9A-F]{12}$/)
      expect(judge?.loginId).not.toBe(oldId)
      expect(await db.user.findUnique({ where: { loginId: oldId } })).toBeNull()
      expect((await db.user.findUniqueOrThrow({ where: { id: judgeId } })).passwordHash).toBe('unused')
      expect((await db.session.findUniqueOrThrow({ where: { id: session.id } })).revokedAt).toBeInstanceOf(Date)
    })
  })

  it('renames a judge, changes the password and pauses access during judging', async () => {
    await withRoster('JUDGING', async (db, eventId, request) => {
      const judgeId = await addJudge(db, eventId, 1)
      const session = await db.session.create({
        data: { userId: judgeId, csrfTokenHash: 'unused', expiresAt: new Date(Date.now() + 60_000) },
      })
      const patched = await request('PATCH', `/${eventId}/judges/${judgeId}`, { ...judgeInputData, active: false })
      expect(patched.status).toBe(200)
      expect(setupSchema.parse(patched.body).judges).toMatchObject([{ id: judgeId, displayName: 'Mira Chen', active: false }])
      const account = await db.user.findUniqueOrThrow({ where: { id: judgeId } })
      expect(await bcrypt.compare(judgeInputData.password, account.passwordHash)).toBe(true)
      expect(await db.session.findUnique({ where: { id: session.id } })).toMatchObject({ revokedAt: expect.any(Date) })
    })
  })

  it('scopes roster reads, edits and both unique values to the requested event', async () => {
    await withRoster('SETUP', async (db, eventId, request) => {
      const other = await db.competition.create({ data: { id: randomUUID(), name: 'Other event', slug: randomUUID() } })
      const first = await request('POST', `/${eventId}/teams`, teamInputFor('Team Cedar'))
      const second = await request('POST', `/${other.id}/teams`, teamInputFor('Team Rowan'))
      expect([first.status, second.status]).toEqual([201, 201])
      const [otherTeam] = setupSchema.parse(second.body).teams
      expect(otherTeam).toMatchObject({ name: 'Team Rowan', pitchOrder: 1, registrationEntryId: 'entry-1' })
      for (const duplicate of [teamInputFor('Same pitch', 1, 'other-entry'), teamInputFor('Same entry', 2)]) {
        expect(await request('POST', `/${eventId}/teams`, duplicate)).toMatchObject({
          status: 409, body: { error: { code: 'DUPLICATE_VALUE' } },
        })
      }
      const wrongTeamPath = `/${eventId}/teams/${otherTeam!.id}`
      expect(await request('PATCH', wrongTeamPath, { active: false })).toMatchObject({
        status: 404, body: { error: { code: 'TEAM_NOT_FOUND' } },
      })
      expect(await request('DELETE', wrongTeamPath)).toMatchObject({
        status: 404, body: { error: { code: 'TEAM_NOT_FOUND' } },
      })
      const opened = await request('GET', `/${eventId}`)
      expect(setupSchema.parse(opened.body).teams.map(team => team.name)).toEqual(['Team Cedar'])
    })
  })

  it('updates branding, previews and imports CSV, and creates and removes judges in Setup', async () => {
    await withRoster('SETUP', async (db, eventId, request) => {
      const root = `/${eventId}`
      const branded = await request('PATCH', root + '/branding', { name: 'Renamed event', logoUrl: '' })
      expect(branded.status).toBe(200)
      expect(setupSchema.parse(branded.body).competition.name).toBe('Renamed event')
      expect(await request('POST', root + '/csv/preview', { csv })).toMatchObject({
        status: 200, body: { rows: [{ name: 'Team Rowan' }], errors: [] },
      })
      const imported = await request('POST', root + '/csv/import', { csv })
      expect(imported.status).toBe(200)
      expect(setupSchema.parse(imported.body).teams).toMatchObject([{ name: 'Team Rowan', submittedBallots: 0 }])
      const added = await request('POST', root + '/judges', judgeInputData)
      expect(added.status).toBe(201)
      const [judge] = setupSchema.parse(added.body).judges
      expect(judge).toMatchObject({ displayName: 'Mira Chen', seat: 1, loginId: expect.stringMatching(/^PR-/) })
      const removed = await request('DELETE', root + `/judges/${judge!.id}`)
      expect(removed.status).toBe(200)
      expect(setupSchema.parse(removed.body).judges).toEqual([])
      expect(await db.user.findUnique({ where: { id: judge!.id } })).toBeNull()
    })
  })

  it('protects submitted scores if an imported roster would replace them in Setup', async () => {
    await withRoster('SETUP', async (db, eventId, request) => {
      const team = await db.team.create({ data: { competitionId: eventId, name: 'Scored team', project: 'Project', pitchOrder: 1 } })
      const judgeId = await addJudge(db, eventId, 1)
      const ballot = await db.ballot.create({
        data: { competitionId: eventId, judgeId, teamId: team.id, status: 'SUBMITTED', submittedAt: new Date() },
      })
      expect(await request('POST', `/${eventId}/csv/import`, { csv })).toMatchObject({
        status: 409, body: { error: { code: 'TEAM_HAS_SCORES' } },
      })
      expect(await db.ballot.findUnique({ where: { id: ballot.id } })).not.toBeNull()
    })
  })

  it('removes event-less routes and returns 404 for invalid and unknown event IDs', async () => {
    await withRoster('SETUP', async (_db, _eventId, request) => {
      expect(await request('GET', '')).toMatchObject({ status: 404, body: { error: { code: 'NOT_FOUND' } } })
      expect(await request('PATCH', '/branding', { name: 'Old route', logoUrl: '' })).toMatchObject({
        status: 404, body: { error: { code: 'NOT_FOUND' } },
      })
      for (const invalidId of ['not-a-uuid', randomUUID()]) {
        expect(await request('GET', `/${invalidId}`)).toMatchObject({
          status: 404, body: { error: { code: 'EVENT_NOT_FOUND' } },
        })
      }
    })
  })
})
