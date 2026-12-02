import { randomBytes } from 'node:crypto'
import { defineConfig } from '@playwright/test'

const databaseUrl = process.env.PITCHRANK_E2E_DATABASE_URL
if (!databaseUrl || !/^\/[-\w]+_e2e$/.test(new URL(databaseUrl).pathname)) {
  throw new Error('Set PITCHRANK_E2E_DATABASE_URL to a disposable PostgreSQL database ending in _e2e.')
}
process.env.PITCHRANK_E2E_FIXTURE_SLUG ??= 'browser-test-' + randomBytes(8).toString('hex')
process.env.PITCHRANK_E2E_FIXTURE_PASSWORD ??= randomBytes(24).toString('hex')

const origin = 'http://127.0.0.1:5198'
const api = 'http://127.0.0.1:3198'
const env = {
  NODE_ENV: 'test',
  APP_ORIGIN: origin,
  API_HOST: '127.0.0.1',
  API_PORT: '3198',
  PITCHRANK_API_URL: api,
  DATABASE_URL: databaseUrl,
  COMPETITION_SLUG: process.env.PITCHRANK_E2E_FIXTURE_SLUG,
  SESSION_SECRET: randomBytes(32).toString('hex'),
}
export default defineConfig({
  testDir: './e2e',
  timeout: 35_000,
  workers: 1,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  outputDir: 'output/playwright/e2e',
  reporter: 'list',
  use: {
    baseURL: origin, browserName: 'chromium',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined },
  },
  webServer: [
    { command: 'npm run db:generate -w @pitchrank/api && npm run db:migrate -w @pitchrank/api && npm exec -w @pitchrank/api -- tsx src/app/start.ts',
      url: api + '/api/health', reuseExistingServer: false, timeout: 80_000, env },
    { command: 'npm run dev -- --port 5198 --strictPort --bypass-lock',
      url: origin + '/sign-in', reuseExistingServer: false, timeout: 45_000, env: { PITCHRANK_API_URL: api } },
  ],
})
