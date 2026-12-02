import { pathToFileURL } from 'node:url'

export function readDiagnostics(env) {
  const missing = ['DATABASE_URL', 'APP_ORIGIN', 'SESSION_SECRET'].filter(key => !env[key])
  const hints = []
  if (env.SESSION_SECRET && env.SESSION_SECRET.length < 32) hints.push('SESSION_SECRET needs at least 32 characters.')
  if (env.DATABASE_URL && !/^postgres(?:ql)?:\/\//.test(env.DATABASE_URL)) hints.push('DATABASE_URL must use PostgreSQL.')
  return { ready: !missing.length && !hints.length, missing, hints }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = readDiagnostics(process.env)
  if (report.ready) console.log('Local configuration fields are present.')
  else {
    if (report.missing.length) console.error('Missing: ' + report.missing.join(', '))
    for (const hint of report.hints) console.error(hint)
    process.exitCode = 1
  }
}
