import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import type { AddressInfo } from 'node:net'
import { describe, expect, it } from 'vitest'
import { readConfig } from '../../app/config'
import { createApp } from '../../app/host'
import { feature as standingsFeature } from '../standings/routes'
import { requireRole, sessionMiddleware } from './boundary'
import { feature } from './routes'
import { createSessionService } from './service'
import type { Account, StoredSession } from './service'

const origin = 'https://pitchrank.example.test'
const credentials = { identifier: 'PR-ABCDEF012345', password: 'fixture-auth-password' }
const organizerEmail = 'organizer@example.test'

function fixture(role: Account['role'] = 'JUDGE') {
  const account: Account = { id: randomUUID(), email: role === 'ORGANIZER' ? organizerEmail : null, displayName: 'Amira', active: true, role, passwordHash: 'fixture-hash' }
  const rows = new Map<string, StoredSession>()
  let time = new Date('2026-12-02T12:00:00Z')
  const service = createSessionService({
    secret: 'local-session-test-secret-of-more-than-32-bytes',
    passwordMatches: async (password, hash) => password === credentials.password && hash === account.passwordHash,
    paddingHash: 'fixture-padding-hash',
    now: () => time,
    repository: {
      async findAccount(identifier) { return identifier === (account.email ?? credentials.identifier) ? account : null },
      async insert(row) { rows.set(row.id, row) },
      async lookup(id) {
        const row = rows.get(id)
        return row ? { ...row, user: account } : null
      },
      async revoke(id, when) {
        const row = rows.get(id)
        if (row) rows.set(id, { ...row, revokedAt: when })
      },
    },
  })
  const middleware = sessionMiddleware(service, origin)
  const app = createApp({
    config: readConfig({
      NODE_ENV: 'production',
      APP_ORIGIN: origin,
      SESSION_SECRET: 'local-session-test-secret-of-more-than-32-bytes',
      DATABASE_URL: 'postgresql://localhost/pitchrank_test',
    }),
    sessions: service,
    requireSession: middleware,
    features: [
      feature,
      standingsFeature,
      { path: '/organizer-test', register: router => {
        router.get('/', middleware, requireRole('ORGANIZER'), (_request, response) => response.sendStatus(204))
      } },
    ],
  })
  return { account, service, app, advance: () => { time = new Date(time.getTime() + 10 * 60 * 60 * 1000) } }
}

async function onHttp(f: ReturnType<typeof fixture>, run: (url: string) => Promise<void>) {
  const server = createServer(f.app)
  await new Promise<void>((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject))
  try {
    await run('http://127.0.0.1:' + (server.address() as AddressInfo).port)
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()))
  }
}

function login(url: string, { password = credentials.password, sender = origin, identifier = ' pr-abcdef012345 ' } = {}) {
  return fetch(url + '/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: sender },
    body: JSON.stringify({ identifier, password }),
  })
}

describe('session boundary', () => {
  it('denies standings to signed-out users and authenticated organizers', async () => {
    await onHttp(fixture('ORGANIZER'), async url => {
      expect((await fetch(url + '/api/standings')).status).toBe(401)
      const response = await login(url, { identifier: ' Organizer@Example.Test ' })
      expect(response.status).toBe(200)
      const cookie = response.headers.get('set-cookie')!.split(';')[0]!
      expect((await fetch(url + '/api/standings', { headers: { cookie } })).status).toBe(403)
    })
  })

  it('sets a protected cookie and returns only public account data', async () => {
    await onHttp(fixture(), async url => {
      const response = await login(url)
      expect(response.status).toBe(200)
      const fullCookie = response.headers.get('set-cookie')!
      expect(fullCookie).toMatch(/HttpOnly/)
      expect(fullCookie).toMatch(/Secure/)
      expect(fullCookie).toMatch(/SameSite=Lax/)
      const cookie = fullCookie.split(';')[0]!
      const body = await response.json()
      expect(body.user).toMatchObject({ displayName: 'Amira', role: 'JUDGE' })
      expect(body.user).not.toHaveProperty('passwordHash')
      const session = await fetch(url + '/api/session', { headers: { cookie } })
      expect(await session.json()).toEqual(body)
      expect((await fetch(url + '/api/organizer-test', { headers: { cookie } })).status).toBe(403)
    })
  })

  it('returns a generic error for bad credentials and denies another origin', async () => {
    await onHttp(fixture(), async url => {
      expect((await login(url, { password: 'wrong' })).status).toBe(401)
      expect((await login(url, { sender: 'https://untrusted.example.test' })).status).toBe(403)
      for (const method of ['GET', 'POST']) {
        const formerShortcut = await fetch(url + '/api/session/demo', { method, headers: { Origin: origin } })
        expect(formerShortcut.status).toBe(404)
      }
    })
  })

  it('requires a CSRF token to revoke the session and prevents reuse of the revoked cookie', async () => {
    await onHttp(fixture(), async url => {
      const response = await login(url)
      const cookie = response.headers.get('set-cookie')!.split(';')[0]!
      const { csrfToken } = await response.json()
      expect((await fetch(url + '/api/session', { method: 'DELETE', headers: { cookie, Origin: origin } })).status).toBe(403)
      const signedOut = await fetch(url + '/api/session', { method: 'DELETE', headers: { cookie, Origin: origin, 'X-CSRF-Token': csrfToken } })
      expect(signedOut.status).toBe(204)
      expect((await fetch(url + '/api/session', { headers: { cookie } })).status).toBe(401)
    })
  })

  it('validates the signed token expiration and ongoing account activity', async () => {
    const f = fixture()
    const { token } = await f.service.login(credentials.identifier, credentials.password)
    f.account.active = false
    await expect(f.service.authenticate(token)).rejects.toMatchObject({ status: 401 })
    f.account.active = true
    f.advance()
    await expect(f.service.authenticate(token)).rejects.toMatchObject({ status: 401 })
  })
})
