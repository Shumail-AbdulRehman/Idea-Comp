import { parse } from 'csv-parse/sync'
import { csvTeamSchema, teamMemberRecord } from '@pitchrank/contracts/configuration'
import { trackNameSchema } from '@pitchrank/contracts/tracks'
import type { z } from 'zod'
import type { Competition, Prisma } from '../../generated/prisma/client.js'
import { HttpError } from '../../app/host.js'
import { eventTrack, unknownTrackMessage } from './event-tracks.js'

export function assertSetup(state: Competition['status'], action: string) {
  if (state !== 'SETUP') throw new HttpError(409, 'CONFIGURATION_LOCKED', `${action} is locked after judging starts.`)
}

export function reviewCsv(csv: string, tracks: readonly string[]) {
  let records: string[][]
  try {
    records = parse(csv, { bom: true, trim: true, skip_empty_lines: true, max_record_size: 10_000 })
  } catch {
    return { rows: [], errors: [{ row: 0, message: 'This CSV could not be read. Check its quotes and column count.' }] }
  }
  const header = records.shift()?.map(value => value.toLowerCase()) ?? []
  const keys = ['name', 'project', 'pitchorder', 'description', 'teamlead', 'organization', 'members', 'track']
  if (new Set(header).size !== header.length || !keys.slice(0, 3).every(key => header.includes(key)) || header.some(key => !keys.includes(key))) {
    return { rows: [], errors: [{ row: 1, message: 'Use unique name, project and pitchOrder headers. Optional columns are description, teamLead, organization, members and track.' }] }
  }
  if (!records.length || records.length > 500) {
    return { rows: [], errors: [{ row: 0, message: 'Include between 1 and 500 teams.' }] }
  }
  const rows: z.infer<typeof csvTeamSchema>[] = []
  const errors: { row: number; message: string }[] = []
  const orders = new Set<number>()
  records.forEach((record, index) => {
    const value = (key: string) => record[header.indexOf(key)] ?? ''
    const row = index + 2
    let members: unknown = []
    const memberCell = value('members')
    if (memberCell) {
      try { members = JSON.parse(memberCell) }
      catch { errors.push({ row, message: 'Members must be a JSON array of name, sap and email objects.' }); return }
    }
    const trackCell = value('track').trim()
    const track = trackCell ? eventTrack(tracks, trackCell) : undefined
    if (trackCell && !track) {
      errors.push({ row, message: unknownTrackMessage(trackCell) })
      return
    }
    if (track && !trackNameSchema.safeParse(track).success) {
      errors.push({ row, message: 'Use 160 characters or fewer for the track name.' })
      return
    }
    const parsed = csvTeamSchema.safeParse({
      name: value('name'), project: value('project'), pitchOrder: Number(value('pitchorder')),
      description: value('description'), teamLead: value('teamlead'), organization: value('organization'),
      members, ...(track ? { registration: { track } } : {}),
    })
    if (!parsed.success) {
      errors.push({ row, message: 'Enter a team name, project and a whole pitch number from 1 to 500. Each listed member needs a name, SAP ID, and valid email.' })
      return
    }
    if (orders.has(parsed.data.pitchOrder)) {
      errors.push({ row, message: 'Pitch order ' + parsed.data.pitchOrder + ' is already in this CSV.' })
      return
    }
    orders.add(parsed.data.pitchOrder)
    rows.push(parsed.data)
  })
  return { rows, errors }
}

export async function readSetup(db: Prisma.TransactionClient, event: Pick<Competition, 'id' | 'name' | 'logoUrl' | 'slug' | 'status' | 'tracks'>) {
  const [teams, assignments, rubric] = await Promise.all([
    db.team.findMany({ where: { competitionId: event.id }, orderBy: { pitchOrder: 'asc' }, select: {
      id: true, name: true, project: true, pitchOrder: true, description: true,
      teamLead: true, organization: true, members: true, active: true,
      registrationEntryId: true, registration: true, businessModel: true, legacyMemberNotes: true,
      _count: { select: { ballots: { where: { status: 'SUBMITTED' } } } },
    } }),
    db.judgeAssignment.findMany({ where: { competitionId: event.id }, orderBy: { seat: 'asc' },
      include: {
        judge: { select: { id: true, displayName: true, loginId: true, active: true } },
        ballots: { where: { status: 'SUBMITTED' }, select: { team: { select: { active: true } } } },
      },
    }),
    db.criterion.findMany({ where: { competitionId: event.id, active: true }, orderBy: { displayOrder: 'asc' },
      select: { id: true, name: true, description: true, displayOrder: true } }),
  ])
  const { id, name, logoUrl, slug, status, tracks } = event
  return {
    competition: { id, name, logoUrl, slug, status, tracks },
    teams: teams.map(({ description, teamLead, organization, members, _count, ...team }) => ({
      ...team, description: description ?? '', teamLead: teamLead ?? '', organization: organization ?? '', members: teamMemberRecord.array().parse(members),
      submittedBallots: _count.ballots,
    })),
    judges: assignments.map(({ seat, judge, ballots }) => ({
      ...judge, seat, submittedBallots: ballots.length,
      activeTeamBallots: ballots.filter(ballot => ballot.team.active).length,
    })),
    rubric,
  }
}
