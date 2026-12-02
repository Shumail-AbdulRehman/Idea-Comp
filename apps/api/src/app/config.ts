import { z } from 'zod'

const env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_HOST: z.string().min(1).default('127.0.0.1'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  APP_ORIGIN: z.url({ protocol: /^https?$/ }).refine(value => new URL(value).origin === value).optional(),
  SESSION_SECRET: z.string().min(32).optional(),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }).optional(),
  COMPETITION_SLUG: z.string().regex(/^[a-z0-9-]+$/).default("launchpad"),
})

export function readConfig(config: NodeJS.ProcessEnv) {
  const parsed = env.safeParse(Object.fromEntries(Object.entries(config).filter(([, value]) => value !== '')))
  if (!parsed.success) {
    throw new Error('Invalid environment keys: ' + parsed.error.issues.map(issue => issue.path.join('.')).join(', '))
  }
  const data = parsed.data
  if (data.NODE_ENV === 'production' && (!data.APP_ORIGIN?.startsWith('https://') || !data.DATABASE_URL || !data.SESSION_SECRET)) {
    throw new Error('Production requires an HTTPS APP_ORIGIN and both DATABASE_URL and SESSION_SECRET')
  }
  return data
}

export type AppConfig = ReturnType<typeof readConfig>
