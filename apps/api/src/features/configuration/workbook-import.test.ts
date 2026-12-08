import { describe, expect, it, vi } from 'vitest'
import { businessModelFields } from '@pitchrank/contracts/registration'
import type { Storage } from '../../storage/client.js'
import { applyWorkbookImport, planWorkbookImport, previewWorkbookImport, summarizeWorkbookRows, validateWorkbookRows } from './workbook-import.js'

const businessModel = Object.fromEntries(businessModelFields.map(([key]) => [key, 'Details for ' + key]))
const row = {
  name: 'Atlas',
  project: 'Atlas',
  teamLead: 'Alex Example',
  pitchOrder: 1,
  registrationEntryId: '4',
  registration: {
    track: 'Software',
    teamSize: 2,
    leadSap: '01234',
    leadEmail: 'alex@example.test',
    leadPhone: '03001234567',
    degreeProgram: 'Computer science',
    semester: '6',
  },
  businessModel,
  members: [{ name: 'Sam Example', sap: '01235', email: null }],
  legacyMemberNotes: 'Sam Example (01235)',
}

const judgingEvent = { id: '10000000-0000-4000-8000-000000000001', status: 'JUDGING', isCurrent: true, isDemo: false }
const setupEvent = { id: '10000000-0000-4000-8000-000000000002', status: 'SETUP', isCurrent: false, isDemo: false }
const organizerEmail = 'organizer@example.test'

function importStorage(tracks: string[] = []) {
  const db = {
    competition: {
      findUnique: vi.fn(async ({ where }: { where: { id: string } }) =>
        [{ ...judgingEvent, tracks: [] }, { ...setupEvent, tracks }].find(event => event.id === where.id) ?? null),
    },
    user: { findUnique: vi.fn().mockResolvedValue({ id: 'organizer', active: true, role: 'ORGANIZER' }) },
    team: {
      findMany: vi.fn().mockResolvedValue([]),
      createMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
    auditEvent: { create: vi.fn() },
  }
  return { db, storage: { serializable: (run: (transaction: typeof db) => Promise<unknown>) => run(db) } as unknown as Storage }
}

describe('workbook import', () => {
  it('imports into the Setup event identified by ID while another event is current', async () => {
    const { db, storage } = importStorage()
    const rows = validateWorkbookRows([row])

    await expect(applyWorkbookImport(storage, setupEvent.id, organizerEmail, rows)).resolves.toBe(1)

    expect(db.competition.findUnique).toHaveBeenCalledWith({ where: { id: setupEvent.id } })
    expect(db.team.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { competitionId: setupEvent.id } }))
    expect(db.team.createMany).toHaveBeenCalledWith({ data: [{ ...rows[0], competitionId: setupEvent.id }] })
    expect(db.auditEvent.create).toHaveBeenCalledWith({
      data: { actorId: 'organizer', competitionId: setupEvent.id, operation: 'IMPORT_TEAM_WORKBOOK' },
    })
  })

  it('flags each unknown workbook track and refuses to write the roster', async () => {
    const { db, storage } = importStorage(['Hardware'])
    const rows = validateWorkbookRows([
      row,
      { ...row, pitchOrder: 2, registrationEntryId: '5', registration: { ...row.registration, track: 'Health' } },
    ])
    const errors = await previewWorkbookImport(storage, setupEvent.id, rows)
    expect(errors).toEqual([expect.stringContaining('Entry 4: “Software”'), expect.stringContaining('Entry 5: “Health”')])
    await expect(applyWorkbookImport(storage, setupEvent.id, organizerEmail, rows)).rejects.toThrow(errors.join('\n'))
    expect(db.team.createMany).not.toHaveBeenCalled()
    expect(db.auditEvent.create).not.toHaveBeenCalled()
  })

  it('stores the configured spelling of a matching workbook track', async () => {
    const { db, storage } = importStorage(['SOFTWARE'])
    const rows = validateWorkbookRows([row])
    await expect(previewWorkbookImport(storage, setupEvent.id, rows)).resolves.toEqual([])
    await expect(applyWorkbookImport(storage, setupEvent.id, organizerEmail, rows)).resolves.toBe(1)
    expect(db.team.createMany).toHaveBeenCalledWith({
      data: [{ ...rows[0], registration: { ...row.registration, track: 'SOFTWARE' }, competitionId: setupEvent.id }],
    })
  })

  it.each([judgingEvent.id, '10000000-0000-4000-8000-000000000003', 'unknown-event'])(
    'refuses an event outside Setup or an unavailable event (%s)',
    async eventId => {
      const { db, storage } = importStorage()
      await expect(applyWorkbookImport(storage, eventId, organizerEmail, validateWorkbookRows([row])))
        .rejects.toThrow('Select an existing event in Setup.')
      expect(db.team.createMany).not.toHaveBeenCalled()
      expect(db.auditEvent.create).not.toHaveBeenCalled()
    },
  )

  it('validates complete registrations and saves partial member records for review', () => {
    const rows = validateWorkbookRows([row])
    expect(rows[0]).toMatchObject(row)
    expect(summarizeWorkbookRows(rows)).toEqual({ total: 1, needsReview: 1, memberCountsNeedingReview: 0 })
  })

  it('flags both missing members and an additional-member note on a solo entry', () => {
    const rows = validateWorkbookRows([
      { ...row, registration: { ...row.registration, teamSize: 3 } },
      { ...row, registrationEntryId: '8', pitchOrder: 2, registration: { ...row.registration, teamSize: 1 }, members: [] },
    ])
    expect(summarizeWorkbookRows(rows)).toEqual({ total: 2, needsReview: 2, memberCountsNeedingReview: 2 })
  })

  it('rejects incomplete business data and duplicate registration IDs', () => {
    expect(() => validateWorkbookRows([{ ...row, businessModel: { ...businessModel, proposedSolution: '' } }])).toThrow('proposedSolution')
    expect(() => validateWorkbookRows([row, { ...row, pitchOrder: 2 }])).toThrow('unique')
    expect(() => validateWorkbookRows([{ ...row, pitchOrder: 2 }])).toThrow('consecutive')
  })

  it('lets empty and already-imported rosters proceed while protecting existing records', () => {
    const rows = validateWorkbookRows([row])
    expect(planWorkbookImport([], rows)).toBe('insert')
    expect(planWorkbookImport(structuredClone(rows), rows)).toBe('unchanged')
    expect(() => planWorkbookImport([{ ...rows[0], active: false }], rows)).toThrow('existing roster differs')
    expect(() => planWorkbookImport([{ ...rows[0], registrationEntryId: '7' }], rows)).toThrow('existing roster differs')
  })
})
