import { describe, expect, it } from 'vitest'
import { businessModelFields } from '@pitchrank/contracts/registration'
import { planWorkbookImport, summarizeWorkbookRows, validateWorkbookRows } from './workbook-import.js'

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

describe('workbook import', () => {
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
