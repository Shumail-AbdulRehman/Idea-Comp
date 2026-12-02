import { matchRoutes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { composeRoutes } from './router'

describe('feature route registration', () => {
  const feature = { routes: [{ path: '/judge' }, { path: '/teams' }] }

  it('retains the route registered by each feature', () => {
    expect(matchRoutes(composeRoutes([feature]), '/teams')?.[0]?.route.path).toBe('/teams')
  })

  it('provides an explicit fallback for unavailable routes', () => {
    expect(matchRoutes(composeRoutes([feature]), '/missing')?.[0]?.route.path).toBe('*')
  })
})
