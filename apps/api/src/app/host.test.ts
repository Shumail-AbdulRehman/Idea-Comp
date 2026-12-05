import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { AddressInfo } from 'node:net'
import { describe, expect, it } from 'vitest'
import { readConfig } from './config'
import { createApp } from './host'

const config = readConfig({ NODE_ENV: 'test' })

async function withHost(app: ReturnType<typeof createApp>, check: (url: string) => Promise<void>) {
  const server = createServer(app)
  await new Promise<void>((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject))
  const address = server.address() as AddressInfo
  try {
    await check('http://127.0.0.1:' + address.port)
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
}

describe('HTTP host', () => {
  it('ignores environment variables outside the app configuration', () => {
    expect(readConfig({ NODE_ENV: 'test', UNRECOGNIZED_SETTING: 'unused' })).toEqual(config)
  })

  it('reports HTTP availability and distinguishes unavailable storage', async () => {
    await withHost(createApp({ config }), async url => {
      const response = await fetch(url + '/api/health')
      expect(response.status).toBe(200)
      expect(await response.json()).toEqual({ status: 'ok', database: 'not-configured' })
    })
    await withHost(createApp({ config, checkStorage: async () => { throw new Error('database outage') } }), async url => {
      const response = await fetch(url + '/api/health')
      expect(response.status).toBe(503)
      expect(await response.json()).toEqual({ status: 'unavailable', database: 'unavailable' })
    })
  })

  it('fails closed without a session service and handles invalid JSON without leaking details', async () => {
    const features = [{
      path: '/private',
      register: ((router, { requireSession }) => {
        router.get('/', requireSession, (_request, response) => response.sendStatus(204))
      }) satisfies NonNullable<Parameters<typeof createApp>[0]['features']>[number]['register'],
    }]
    await withHost(createApp({ config, features }), async url => {
      const forbidden = await fetch(url + '/api/private')
      expect(forbidden.status).toBe(401)
      const invalid = await fetch(url + '/api/private', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{invalid' })
      expect(invalid.status).toBe(400)
      expect(await invalid.json()).toEqual({ error: { code: 'INVALID_JSON', message: 'The request body is not valid JSON.' } })
    })
  })

  it('serves the web shell without replacing unknown API routes with HTML', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'pitchrank-web-'))
    try {
      await writeFile(join(directory, 'index.html'), '<title>PitchRank</title>')
      await withHost(createApp({ config, webRoot: directory }), async url => {
        const shell = await fetch(url + '/judge')
        expect(shell.headers.get('cache-control')).toBe('no-store')
        expect(await shell.text()).toContain('<title>PitchRank</title>')
        expect((await fetch(url + '/api/unknown')).status).toBe(404)
      })
    } finally {
      await rm(directory, { recursive: true })
    }
  })
})
