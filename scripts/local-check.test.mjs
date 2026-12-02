import { describe, expect, it } from 'vitest'
import { readDiagnostics } from './local-check.mjs'

describe('local setup diagnostic', () => {
  it('lists missing environment fields without values', () => {
    expect(readDiagnostics({}).missing).toEqual(['DATABASE_URL', 'APP_ORIGIN', 'SESSION_SECRET'])
  })
  it('does not echo invalid database credentials', () => {
    const report = readDiagnostics({ DATABASE_URL: 'bad-protocol://sample-private-value', APP_ORIGIN: 'http://localhost:5173', SESSION_SECRET: 'short' })
    expect(report.ready).toBe(false)
    expect(JSON.stringify(report)).not.toContain('sample-private-value')
  })
})
