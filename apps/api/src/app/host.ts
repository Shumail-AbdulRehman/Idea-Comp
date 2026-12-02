import { existsSync } from 'node:fs'
import { join } from 'node:path'
import express from 'express'
import type { ErrorRequestHandler, RequestHandler, Router } from 'express'
import type { AppConfig } from './config.js'
import type { Storage } from '../storage/client.js'
import type { SessionService } from '../features/session/service.js'

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message)
  }
}

export interface FeatureDependencies {
  config: AppConfig
  storage?: Storage
  sessions?: SessionService
  requireSession: RequestHandler
}

export interface FeatureRegistration {
  path: string
  register: (router: Router, dependencies: FeatureDependencies) => void
}

interface AppOptions {
  config: AppConfig
  storage?: Storage
  sessions?: SessionService
  features?: FeatureRegistration[]
  requireSession?: RequestHandler
  checkStorage?: () => Promise<void>
  webRoot?: string
}

const denySession: RequestHandler = (_request, _response, next) => {
  next(new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.'))
}

const errors: ErrorRequestHandler = (error: unknown, _request, response, next) => {
  if (response.headersSent) {
    next(error)
    return
  }
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: { code: error.code, message: error.message } })
    return
  }
  if (error instanceof Error && 'type' in error) {
    if (error.type === 'entity.parse.failed') {
      response.status(400).json({ error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON.' } })
      return
    }
    if (error.type === 'entity.too.large') {
      response.status(413).json({ error: { code: 'REQUEST_TOO_LARGE', message: 'The request body is too large.' } })
      return
    }
  }
  response.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'PitchRank could not complete the request.' } })
}

export function createApp({ config, features = [], requireSession = denySession, storage, sessions, checkStorage = storage?.health, webRoot }: AppOptions) {
  const app = express()
  const api = express.Router()
  app.disable('x-powered-by')
  api.use(express.json({ limit: '256kb' }))
  api.get('/health', async (_request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    if (!checkStorage) {
      const healthy = config.NODE_ENV !== 'production'
      response.status(healthy ? 200 : 503).json({ status: healthy ? 'ok' : 'unavailable', database: 'not-configured' })
      return
    }
    try {
      await checkStorage()
      response.json({ status: 'ok', database: 'ready' })
    } catch {
      response.status(503).json({ status: 'unavailable', database: 'unavailable' })
    }
  })
  for (const feature of features) {
    const router = express.Router()
    feature.register(router, { config, requireSession, storage, sessions })
    api.use(feature.path, router)
  }
  api.use((_request, _response, next) => next(new HttpError(404, 'NOT_FOUND', 'API route not found.')))
  app.use('/api', api)

  if (webRoot && existsSync(join(webRoot, 'index.html'))) {
    app.use(express.static(webRoot, { index: false }))
    app.get('/{*path}', (request, response, next) => {
      if (!request.accepts('html')) return next()
      response.setHeader('Cache-Control', 'no-store')
      response.sendFile(join(webRoot, 'index.html'))
    })
  }
  app.use(errors)
  return app
}
