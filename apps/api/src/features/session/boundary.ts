import { randomBytes } from 'node:crypto'
import bcrypt from 'bcrypt'
import type { RequestHandler, Response } from 'express'
import { HttpError } from '../../app/host.js'
import type { AppConfig } from '../../app/config.js'
import type { Storage } from '../../storage/client.js'
import { createSessionService } from './service.js'
import type { Principal, SessionService } from './service.js'

export const sessionCookie = 'pitchrank_session'

export function readSessionCookie(header: string | undefined) {
  for (const item of header?.split(';') ?? []) {
    const [name, ...values] = item.trim().split('=')
    if (name === sessionCookie && values.length === 1) return values[0]
  }
}

export function cookieSettings(config: AppConfig) {
  return { httpOnly: true, secure: config.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/' }
}

export function principalOf(response: Response): Principal {
  const principal = response.locals.session as Principal | undefined
  if (!principal) throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
  return principal
}

export function assertAppOrigin(allowed: string, actual: string | undefined) {
  if (actual !== allowed) throw new HttpError(403, 'ORIGIN_REJECTED', 'This action must come from the PitchRank application.')
}

export async function buildSessionService(config: AppConfig, storage?: Storage) {
  if (!config.SESSION_SECRET || !config.APP_ORIGIN || !storage) return undefined
  const { prisma } = storage
  const paddingHash = await bcrypt.hash(randomBytes(24).toString('base64url'), 12)
  return createSessionService({
    secret: config.SESSION_SECRET,
    passwordMatches: bcrypt.compare,
    paddingHash,
    repository: {
      async findAccount(identifier) {
        if (identifier.endsWith('@pitchrank.demo')) return null
        return identifier.includes('@')
          ? prisma.user.findUnique({ where: { email: identifier, role: 'ORGANIZER' } })
          : prisma.user.findUnique({ where: { loginId: identifier, role: 'JUDGE' } })
      },
      async insert(data) { await prisma.session.create({ data }) },
      async lookup(id) {
        const row = await prisma.session.findUnique({ where: { id }, include: { user: true } })
        if (row?.user.email?.endsWith('@pitchrank.demo') || row?.user.role === 'JUDGE' && !row.user.loginId) return null
        return row
      },
      async revoke(id, revokedAt) {
        await prisma.session.updateMany({ where: { id, revokedAt: null }, data: { revokedAt } })
      },
    },
  })
}

export function sessionMiddleware(service: SessionService, origin: string): RequestHandler {
  return async (request, response, next) => {
    try {
      const principal = await service.authenticate(readSessionCookie(request.headers.cookie))
      if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
        assertAppOrigin(origin, request.get('Origin'))
        service.assertCsrf(principal, request.get('X-CSRF-Token'))
      }
      response.locals.session = principal
      next()
    } catch (error) {
      next(error)
    }
  }
}

export function requireRole(role: Principal['account']['role']): RequestHandler {
  return (_request, response, next) => {
    if (principalOf(response).account.role !== role) {
      next(new HttpError(403, 'FORBIDDEN', 'You do not have access to this area.'))
      return
    }
    next()
  }
}

export async function requireJudgeAssignment(principal: Principal, storage: Pick<Storage['prisma'], 'judgeAssignment'>, competitionId: string) {
  if (principal.account.role !== 'JUDGE') {
    throw new HttpError(403, 'FORBIDDEN', 'Only assigned judges can access this area.')
  }
  const assignment = await storage.judgeAssignment.findUnique({
    where: { competitionId_judgeId: { competitionId, judgeId: principal.account.id } },
    include: { judge: { select: { active: true } } },
  })
  if (assignment?.judge.active) return assignment

  if (!assignment) {
    const other = await storage.judgeAssignment.findFirst({
      where: { judgeId: principal.account.id, competitionId: { not: competitionId }, judge: { active: true } },
      orderBy: [{ competition: { createdAt: 'desc' } }, { competitionId: 'asc' }],
      select: { competition: { select: { name: true, status: true } } },
    })
    if (other) {
      const { name, status } = other.competition
      const messages = {
        SETUP: `${name} hasn't opened yet.`,
        COMPLETED: `${name} has ended. Thank you for judging.`,
        JUDGING: `${name} is no longer the current event.`,
      }
      throw new HttpError(403, 'EVENT_NOT_CURRENT', messages[status])
    }
  }

  throw new HttpError(403, 'NOT_ASSIGNED', 'You are not assigned to this competition.')
}
