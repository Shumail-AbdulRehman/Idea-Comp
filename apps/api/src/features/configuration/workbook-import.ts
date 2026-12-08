import { isDeepStrictEqual } from 'node:util'
import { z } from 'zod'
import { teamInput, teamMemberRecord } from '@pitchrank/contracts/configuration'
import { businessModelSchema, registrationEntryIdSchema, registrationSchema } from '@pitchrank/contracts/registration'
import { trackNameSchema } from '@pitchrank/contracts/tracks'
import { HttpError } from '../../app/host.js'
import type { Prisma } from '../../generated/prisma/client.js'
import type { Storage } from '../../storage/client.js'
import { requireEventById } from '../lifecycle/event-scope.js'
import { retrySerializable } from '../lifecycle/service.js'
import { eventTrack, unknownTrackMessage } from './event-tracks.js'

const workbookRowSchema = teamInput.pick({ name: true, project: true, pitchOrder: true }).extend({
  teamLead: z.string().trim().min(1).max(100),
  registrationEntryId: registrationEntryIdSchema,
  registration: registrationSchema.extend({ track: trackNameSchema }),
  businessModel: businessModelSchema,
  members: teamMemberRecord.array().max(20),
  legacyMemberNotes: z.string().trim().max(12_000).nullable(),
  active: z.literal(true).default(true),
}).strict()

const workbookSchema = z.array(workbookRowSchema).min(1).max(500)
type WorkbookRow = z.infer<typeof workbookRowSchema>
const emptyMemberNotes = new Set(['', 'none', 'no', 'n/a', 'na', 'not applicable', '-', '—'])

export class WorkbookImportError extends Error {}

export function validateWorkbookRows(input: unknown) {
  const parsed = workbookSchema.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const field = issue?.path.length ? ' (' + issue.path.join('.') + ')' : ''
    throw new WorkbookImportError('Workbook row data is incomplete or invalid' + field + '.')
  }
  const rows = parsed.data
  if (new Set(rows.map(row => row.registrationEntryId)).size !== rows.length) {
    throw new WorkbookImportError('Registration entry IDs must be unique.')
  }
  if (rows.some((row, index) => row.pitchOrder !== index + 1)) {
    throw new WorkbookImportError('Workbook pitch order must be consecutive, starting at 1.')
  }
  return rows
}

export function summarizeWorkbookRows(rows: readonly WorkbookRow[]) {
  let memberCountsNeedingReview = 0
  let needsReview = 0
  for (const row of rows) {
    const hasAdditionalMemberNote = !emptyMemberNotes.has(row.legacyMemberNotes?.trim().toLowerCase() ?? '')
    const countNeedsReview = row.members.length + 1 !== row.registration.teamSize ||
      row.registration.teamSize === 1 && hasAdditionalMemberNote
    if (countNeedsReview) memberCountsNeedingReview++
    if (countNeedsReview || row.members.some(member => !member.sap || !member.email)) needsReview++
  }
  return { total: rows.length, needsReview, memberCountsNeedingReview }
}

export function planWorkbookImport(current: readonly unknown[], incoming: readonly WorkbookRow[]) {
  if (current.length === 0) return 'insert'
  if (current.length === incoming.length && current.every((row, index) => isDeepStrictEqual(row, incoming[index]))) return 'unchanged'
  throw new WorkbookImportError('The existing roster differs from the workbook. Import requires an empty roster or the previously imported rows.')
}

async function workbookTarget(db: Prisma.TransactionClient, eventId: string) {
  const event = await requireEventById(db, eventId).catch(error => {
    if (error instanceof HttpError && error.code === 'EVENT_NOT_FOUND') {
      throw new WorkbookImportError('Select an existing event in Setup.')
    }
    throw error
  })
  if (event.status !== 'SETUP' || event.isDemo) throw new WorkbookImportError('Select an existing event in Setup.')
  return event
}

function reviewWorkbookTracks(tracks: readonly string[], rows: readonly WorkbookRow[]) {
  const errors: string[] = []
  const validRows = rows.flatMap(row => {
    const track = eventTrack(tracks, row.registration.track)
    if (track) return [{ ...row, registration: { ...row.registration, track } }]
    errors.push(`Entry ${row.registrationEntryId}: ${unknownTrackMessage(row.registration.track)}`)
    return []
  })
  return { rows: validRows, errors }
}

export function previewWorkbookImport(storage: Storage, eventId: string, rows: WorkbookRow[]) {
  return retrySerializable(storage.serializable, async db => {
    const event = await workbookTarget(db, eventId)
    return reviewWorkbookTracks(event.tracks, rows).errors
  })
}

export async function applyWorkbookImport(storage: Storage, eventId: string, organizerEmail: string, rows: WorkbookRow[]) {
  return retrySerializable(storage.serializable, async db => {
    const event = await workbookTarget(db, eventId)
    const organizer = await db.user.findUnique({ where: { email: organizerEmail }, select: { id: true, active: true, role: true } })
    if (!organizer?.active || organizer.role !== 'ORGANIZER' || organizerEmail.endsWith('@pitchrank.demo')) {
      throw new WorkbookImportError('ORGANIZER_EMAIL must identify an active organizer.')
    }
    const review = reviewWorkbookTracks(event.tracks, rows)
    if (review.errors.length) throw new WorkbookImportError(review.errors.join('\n'))
    const existing = await db.team.findMany({
      where: { competitionId: event.id },
      select: {
        name: true, project: true, pitchOrder: true, teamLead: true, registrationEntryId: true, registration: true,
        businessModel: true, members: true, legacyMemberNotes: true, active: true,
      },
      orderBy: { pitchOrder: 'asc' },
    })
    if (planWorkbookImport(existing, review.rows) === 'unchanged') return 0
    const created = await db.team.createMany({ data: review.rows.map(row => ({ ...row, competitionId: event.id })) })
    await db.auditEvent.create({ data: { competitionId: event.id, actorId: organizer.id, operation: 'IMPORT_TEAM_WORKBOOK' } })
    return created.count
  })
}
