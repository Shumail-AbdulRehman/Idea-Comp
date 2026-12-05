import { stdin } from 'node:process'
import { parseArgs } from 'node:util'
import { z } from 'zod'
import { emailInput } from '@pitchrank/contracts/configuration'
import { createStorage } from '../../storage/client.js'
import { applyWorkbookImport, summarizeWorkbookRows, validateWorkbookRows, WorkbookImportError } from './workbook-import.js'

async function main() {
  let values
  try {
    ({ values } = parseArgs({ options: { apply: { type: 'boolean' }, event: { type: 'string' } } }))
  } catch {
    throw new WorkbookImportError('Use --event <id> to choose the target event and --apply to import.')
  }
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
  if (!values.apply) {
    console.log('Dry run complete. Use --event <id> --apply to import into a Setup event.')
    return
  }

  const eventId = z.uuid().safeParse(values.event)
  if (!eventId.success) {
    throw new WorkbookImportError('Provide a valid event ID using --event <id> before applying.')
  }
  const config = z.object({
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    ORGANIZER_EMAIL: emailInput,
  }).safeParse(process.env)
  if (!config.success) {
    throw new WorkbookImportError('Set DATABASE_URL and ORGANIZER_EMAIL before applying.')
  }
  const { DATABASE_URL: databaseUrl, ORGANIZER_EMAIL: email } = config.data
  const storage = createStorage(databaseUrl)
  try {
    const count = await applyWorkbookImport(storage, eventId.data, email, rows)
    console.log(count > 0 ? `Imported ${count} teams into the event.` : 'The imported roster is already present.')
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
