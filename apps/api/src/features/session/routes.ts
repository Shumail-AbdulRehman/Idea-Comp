import { credentialsSchema } from '@pitchrank/contracts/session'
import { HttpError } from '../../app/host.js'
import type { FeatureRegistration } from '../../app/host.js'
import { assertAppOrigin, cookieSettings, principalOf, sessionCookie } from './boundary.js'
import { sessionData } from './service.js'

function createLoginLimiter(windowMs = 60_000, maximum = 16) {
  const visits = new Map<string, { until: number; count: number }>()
  let nextSweep = 0
  return (key: string, now = Date.now()) => {
    if (now >= nextSweep || visits.size > 5_000) {
      for (const [address, window] of visits) if (window.until <= now) visits.delete(address)
      nextSweep = now + windowMs
    }
    let window = visits.get(key)
    if (!window || window.until <= now) {
      if (visits.size >= 5_000 && !visits.has(key)) throw new HttpError(429, 'LOGIN_RATE_LIMITED', 'Try again in a minute.')
      window = { until: now + windowMs, count: 0 }
      visits.set(key, window)
    }
    if (++window.count > maximum) throw new HttpError(429, 'LOGIN_RATE_LIMITED', 'Try again in a minute.')
  }
}

export const feature: FeatureRegistration = {
  path: '/session',
  register(router, { config, requireSession, sessions }) {
    const limiter = createLoginLimiter()
    router.use((_request, response, next) => {
      response.setHeader('Cache-Control', 'no-store')
      next()
    })

    router.post('/', async (request, response) => {
      if (!sessions || !config.APP_ORIGIN) throw new HttpError(503, 'SESSION_UNAVAILABLE', 'Sign-in is unavailable.')
      assertAppOrigin(config.APP_ORIGIN, request.get('Origin'))
      limiter(request.ip ?? 'unknown')
      const credentials = credentialsSchema.safeParse(request.body)
      if (!credentials.success) throw new HttpError(400, 'INVALID_CREDENTIALS_INPUT', 'Enter an organizer email or judge ID, and a password.')
      const login = await sessions.login(credentials.data.identifier, credentials.data.password)
      response.cookie(sessionCookie, login.token, { ...cookieSettings(config), expires: login.principal.expiresAt })
      response.json(sessionData(login.principal))
    })

    router.get('/', requireSession, (_request, response) => {
      response.json(sessionData(principalOf(response)))
    })

    router.delete('/', requireSession, async (_request, response) => {
      const principal = principalOf(response)
      await sessions?.revoke(principal)
      response.clearCookie(sessionCookie, cookieSettings(config))
      response.sendStatus(204)
    })
  },
}
