import { describe, expect, it } from 'vitest'
import { dashboardSchema } from './dashboard'

const dashboard = {
  viewer: { name: 'Amira Reyes', role: 'JUDGE', seat: 1, panelSize: 3 },
  event: { id: 'launchpad', name: 'Launchpad Pitch Challenge', status: 'JUDGING', criterionCount: 6 },
  progress: { total: 24, submitted: 8, untouched: 16 },
  presenter: null,
  recent: [],
  upcoming: [],
}

describe('judge dashboard contract', () => {
  it('accepts an event where there is no current presenter', () => {
    expect(dashboardSchema.parse(dashboard).presenter).toBeNull()
  })

  it('rejects progress that miscounts the active team roster', () => {
    expect(dashboardSchema.safeParse({ ...dashboard, progress: { ...dashboard.progress, untouched: 15 } }).success).toBe(false)
  })

  it('accepts a full panel and rejects a panel of 21', () => {
    expect(dashboardSchema.safeParse({ ...dashboard, viewer: { ...dashboard.viewer, seat: 20, panelSize: 20 } }).success).toBe(true)
    expect(dashboardSchema.safeParse({ ...dashboard, viewer: { ...dashboard.viewer, panelSize: 21 } }).success).toBe(false)
  })

  it('rejects a judge outside the panel or a role other than judge', () => {
    expect(dashboardSchema.safeParse({ ...dashboard, viewer: { ...dashboard.viewer, seat: 21 } }).success).toBe(false)
    expect(dashboardSchema.safeParse({ ...dashboard, viewer: { ...dashboard.viewer, role: 'ORGANIZER' } }).success).toBe(false)
  })
})
