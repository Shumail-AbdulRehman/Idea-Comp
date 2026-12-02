import { stdin } from 'node:process'
import { z } from 'zod'
import { emailInput } from '@pitchrank/contracts/configuration'
import { createStorage } from '../../storage/client.js'
import { applyWorkbookImport, summarizeWorkbookRows, validateWorkbookRows, WorkbookImportError } from './workbook-import.js'

async function main() {
  const apply = process.argv.slice(2).includes('--apply')
  stdin.setEncoding('utf8')
  let source = ''
  for await (const chunk of stdin) source += chunk

  let json: unknown
  try {
    json = JSON.parse(source)
  } catch {
    throw new WorkbookImportError('Run this command through scripts/import-rixon-workbook.py.')
  }
  const rows = validateWorkbookRows(json)
  const summary = summarizeWorkbookRows(rows)
  console.log(`Validated ${summary.total} matched registrations and business models.`)
  console.log(`${summary.needsReview} registrations need member details checked. ${summary.memberCountsNeedingReview} have member counts needing review.`)
  if (!apply) {
    console.log('Dry run complete. Use --apply to import into the configured competition.')
    return
  }

  const config = z.object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    COMPETITION_SLUG: z.string().regex(/^[a-z0-9-]+$/),
    ORGANIZER_EMAIL: emailInput,
  }).safeParse(process.env)
  if (!config.success) {
    throw new WorkbookImportError('Set DATABASE_URL, COMPETITION_SLUG and ORGANIZER_EMAIL before applying.')
  }
  const { DATABASE_URL: databaseUrl, COMPETITION_SLUG: slug, ORGANIZER_EMAIL: email } = config.data
  const storage = createStorage(databaseUrl)
  try {
    const count = await applyWorkbookImport(storage, slug, email, rows)
    console.log(count > 0 ? `Imported ${count} teams into the competition.` : 'The imported roster is already present.')
  } finally {
    await storage.close()
  }
}

try {
  await main()
} catch (error) {
  console.error(error instanceof WorkbookImportError ? error.message : 'The workbook import failed. Verify the database connection and migrations.')
  process.exitCode = 1
}
