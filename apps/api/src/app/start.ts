import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { readConfig } from './config.js'
import { discoverFeatures } from './features.js'
import { createApp } from './host.js'
import { createStorage } from '../storage/client.js'
import { buildSessionService, sessionMiddleware } from '../features/session/boundary.js'

const config = readConfig(process.env)
const features = await discoverFeatures(new URL('../features/', import.meta.url))
const webRoot = fileURLToPath(new URL('../../../web/dist/', import.meta.url))
const storage = config.DATABASE_URL ? createStorage(config.DATABASE_URL) : undefined
const sessions = await buildSessionService(config, storage)
const requireSession = sessions && config.APP_ORIGIN ? sessionMiddleware(sessions, config.APP_ORIGIN) : undefined
const server = createServer(createApp({ config, features, storage, sessions, requireSession, webRoot }))

server.listen(config.API_PORT, config.API_HOST, () => {
  console.log('PitchRank API listening on http://' + config.API_HOST + ':' + config.API_PORT)
})

function stop() {
  const deadline = setTimeout(() => server.closeAllConnections(), 5000)
  deadline.unref()
  server.close(error => {
    clearTimeout(deadline)
    if (error) process.exitCode = 1
    void storage?.close().catch(() => { process.exitCode = 1 })
  })
}

process.once('SIGINT', stop)
process.once('SIGTERM', stop)
