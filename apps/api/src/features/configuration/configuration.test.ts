import { describe, expect, it } from 'vitest'
import { assertSetup, reviewCsv } from './service'
import { judgeInput, teamInput } from '@pitchrank/contracts/configuration'
import { rixon26Rubric } from '@pitchrank/contracts/rubric'

describe('competition setup rules', () => {
  it('normalizes a quoted CSV and preserves explicit pitch order', () => {
    const members = [{ name: 'Jo', sap: '0012', email: 'JO@example.test' }, { name: 'Sam', sap: '0013', email: 'sam@example.test' }]
    const quoted = '"' + JSON.stringify(members).replaceAll('"', '""') + '"'
    const csv = 'name,project,pitchOrder,members\n"Team Cedar","Water, tested",2,' + quoted
    expect(reviewCsv(csv)).toMatchObject({ rows: [{ name: 'Team Cedar', project: 'Water, tested', pitchOrder: 2,
      members: [{ ...members[0], email: 'jo@example.test' }, members[1]] }], errors: [] })
  })

  it('reports malformed input and duplicate pitch order against the CSV row', () => {
    expect(reviewCsv('name,project,pitchOrder\nA,X,1\nB,Y,1').errors).toMatchObject([{ row: 3 }])
    expect(reviewCsv('name,project\nA,X').errors).toMatchObject([{ row: 1 }])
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

  it('locks roster structure once judging starts and uses only the official rubric', () => {
    expect(() => assertSetup('SETUP')).not.toThrow()
    expect(() => assertSetup('JUDGING')).toThrow(/locked/)
    expect(() => assertSetup('COMPLETED')).toThrow(/locked/)
    expect(rixon26Rubric).toHaveLength(10)
  })
})
