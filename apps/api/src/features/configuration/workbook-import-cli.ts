import { stdin } from 'node:process'
import { parseArgs } from 'node:util'
import { z } from 'zod'
import { emailInput } from '@pitchrank/contracts/configuration'
import { createStorage } from '../../storage/client.js'
import { applyWorkbookImport, previewWorkbookImport, summarizeWorkbookRows, validateWorkbookRows, WorkbookImportError } from './workbook-import.js'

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
  if (!values.event && !values.apply) {
    console.log('Dry run complete. Use --event <id> to check event tracks, then add --apply to import.')
    return
  }

  const eventId = z.uuid().safeParse(values.event)
  if (!eventId.success) {
    throw new WorkbookImportError('Provide a valid event ID using --event <id>.')
  }
  const database = z.url({ protocol: /^postgres(ql)?$/ }).safeParse(process.env.DATABASE_URL)
  if (!database.success) throw new WorkbookImportError('Set DATABASE_URL to check the selected event.')
  const storage = createStorage(database.data)
  try {
    if (!values.apply) {
      const errors = await previewWorkbookImport(storage, eventId.data, rows)
      if (errors.length) throw new WorkbookImportError(errors.join('\n'))
      console.log('Dry run complete. Use --apply to import the validated roster.')
      return
    }
    const organizer = emailInput.safeParse(process.env.ORGANIZER_EMAIL)
    if (!organizer.success) throw new WorkbookImportError('Set ORGANIZER_EMAIL before applying.')
    const count = await applyWorkbookImport(storage, eventId.data, organizer.data, rows)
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
