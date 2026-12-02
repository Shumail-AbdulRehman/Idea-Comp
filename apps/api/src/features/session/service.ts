import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import type { CurrentSession } from '@pitchrank/contracts/session'
import { HttpError } from '../../app/host.js'

export interface Account {
  id: string
  email: string | null
  displayName: string
  role: 'JUDGE' | 'ORGANIZER'
  active: boolean
  passwordHash: string
}

export interface StoredSession {
  id: string
  userId: string
  csrfTokenHash: string
  expiresAt: Date
  revokedAt: Date | null
}

export interface SessionRepository {
  findAccount(identifier: string): Promise<Account | null>
  insert(session: StoredSession): Promise<void>
  lookup(id: string): Promise<(StoredSession & { user: Account }) | null>
  revoke(id: string, time: Date): Promise<void>
}

export interface Principal {
  sessionId: string
  account: CurrentSession['user']
  csrfToken: string
  expiresAt: Date
}

interface SessionOptions {
  repository: SessionRepository
  passwordMatches: (password: string, hash: string) => Promise<boolean>
  paddingHash: string
  secret: string
  now?: () => Date
}

const duration = 8 * 60 * 60
const issuer = 'pitchrank'
const audience = 'pitchrank-web'
const digest = (value: string) => createHash('sha256').update(value).digest('hex')
const unauthorized = () => new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')

function hashMatches(value: string, expected: string) {
  if (expected.length !== 64) return false
  const stored = Buffer.from(expected, 'hex')
  return stored.length === 32 && timingSafeEqual(Buffer.from(digest(value), 'hex'), stored)
}

function publicAccount(account: Account): Principal['account'] {
  const { id, displayName, role } = account
  return { id, displayName, role }
}

export function sessionData(principal: Principal): CurrentSession {
  return { user: principal.account, csrfToken: principal.csrfToken, expiresAt: principal.expiresAt.toISOString() }
}

export function createSessionService({ repository, passwordMatches, paddingHash, secret, now = () => new Date() }: SessionOptions) {
  const key = new TextEncoder().encode(secret)

  return {
    async login(identifier: string, password: string) {
      const account = await repository.findAccount(identifier)
      const passwordFits = Buffer.byteLength(password, 'utf8') <= 72
      const match = await passwordMatches(passwordFits ? password : '', account?.passwordHash ?? paddingHash)
      if (!account?.active || !match || !passwordFits) {
        throw new HttpError(401, 'INVALID_CREDENTIALS', 'Sign-in details are incorrect.')
      }

      const sessionId = randomUUID()
      const csrfToken = randomBytes(32).toString('base64url')
      const issuedAt = Math.floor(now().getTime() / 1000)
      const expiresAt = new Date((issuedAt + duration) * 1000)
      const token = await new SignJWT({ csrf: csrfToken })
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(account.id)
        .setJti(sessionId)
        .setIssuer(issuer)
        .setAudience(audience)
        .setIssuedAt(issuedAt)
        .setExpirationTime(issuedAt + duration)
        .sign(key)

      await repository.insert({ id: sessionId, userId: account.id, csrfTokenHash: digest(csrfToken), expiresAt, revokedAt: null })
      return { token, principal: { sessionId, account: publicAccount(account), csrfToken, expiresAt } }
    },

    async authenticate(token: string | undefined): Promise<Principal> {
      if (!token) throw unauthorized()
      let payload
      try {
        payload = (await jwtVerify(token, key, { issuer, audience, algorithms: ['HS256'], currentDate: now() })).payload
      } catch {
        throw unauthorized()
      }
      if (!payload.jti || !payload.sub || typeof payload.csrf !== 'string') throw unauthorized()
      const row = await repository.lookup(payload.jti)
      if (!row || row.revokedAt || row.expiresAt <= now() || !row.user.active || row.userId !== payload.sub || !hashMatches(payload.csrf, row.csrfTokenHash)) {
        throw unauthorized()
      }
      return { sessionId: row.id, account: publicAccount(row.user), csrfToken: payload.csrf, expiresAt: row.expiresAt }
    },

    assertCsrf(principal: Principal, candidate: string | undefined) {
      if (!candidate || candidate.length > 100 || !hashMatches(candidate, digest(principal.csrfToken))) {
        throw new HttpError(403, 'CSRF_REJECTED', 'Reload the page before trying again.')
      }
    },

    revoke(principal: Principal) {
      return repository.revoke(principal.sessionId, now())
    },
  }
}
export type SessionService = ReturnType<typeof createSessionService>
