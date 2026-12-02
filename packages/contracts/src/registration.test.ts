import { describe, expect, it } from 'vitest'
import { registeredTeamInput, teamChanges } from './configuration'
import { businessModelFields, publicRegistrationSchema } from './registration'

const registration = {
  track: 'Software',
  teamSize: 1,
  degreeProgram: 'Computer Science',
  semester: 'Sixth',
  leadSap: '001234',
  leadEmail: 'lead@example.test',
  leadPhone: '03000000000',
}
const businessModel = Object.fromEntries(businessModelFields.map(([key]) => [key, 'A concise registration response.']))
const team = {
  registrationEntryId: '007',
  name: 'Harbor',
  project: 'Harbor',
  pitchOrder: 4,
  teamLead: 'Aisha',
  registration,
  businessModel,
}

describe('workbook registration contracts', () => {
  it('requires each manual field and accepts a solo team without additional members', () => {
    const result = registeredTeamInput.parse(team)
    expect(result.members).toEqual([])
    expect(result.registrationEntryId).toBe('007')
    expect(result.registration.leadSap).toBe('001234')
    for (const [key] of businessModelFields) {
      expect(registeredTeamInput.safeParse({ ...team, businessModel: { ...businessModel, [key]: '' } }).success).toBe(false)
    }
    expect(registeredTeamInput.safeParse({ ...team, registration: { ...registration, leadPhone: '' } }).success).toBe(false)
    expect(registeredTeamInput.safeParse({ ...team, registrationTimestamp: '2026-12-02' }).success).toBe(false)
  })

  it('requires all additional member contacts and matches the declared team size', () => {
    const duo = { ...team, registration: { ...registration, teamSize: 2 } }
    expect(registeredTeamInput.safeParse(duo).success).toBe(false)
    const name = 'Areeb'
    const member = { name, sap: '000003', email: 'member@example.test' }
    expect(registeredTeamInput.safeParse({ ...duo, members: [member] }).success).toBe(true)
    expect(registeredTeamInput.safeParse({ ...duo, members: [{ ...member, email: null }] }).success).toBe(false)
  })

  it('returns public registration fields only and keeps older edits valid', () => {
    expect(publicRegistrationSchema.parse(registration)).toEqual({
      track: 'Software', teamSize: 1, degreeProgram: 'Computer Science', semester: 'Sixth',
    })
    expect(teamChanges.safeParse({ project: 'Updated title' }).success).toBe(true)
    expect(teamChanges.safeParse({ legacyMemberNotes: 'Workbook source' }).success).toBe(false)
  })
})
