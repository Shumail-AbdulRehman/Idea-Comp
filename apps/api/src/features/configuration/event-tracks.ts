import { eventTracksSchema, findTrackName, trackKey, type EventTrackChange } from '@pitchrank/contracts/tracks'
import { HttpError } from '../../app/host.js'
import type { Competition, Prisma } from '../../generated/prisma/client.js'

export function eventTrack(tracks: readonly string[], track: string) {
  return tracks.length ? findTrackName(tracks, track) : track
}

export function unknownTrackMessage(track: string) {
  return `“${track}” is not a track for this event. Choose a track from the event’s list.`
}

export async function changeEventTracks(db: Prisma.TransactionClient, event: Competition, change: EventTrackChange) {
  const { tracks } = event
  let next: string[]
  if (change.action === 'add') {
    next = [...tracks, change.name]
  } else if (change.action === 'reorder') {
    if (tracks.length !== change.tracks.length || tracks.some(track => !change.tracks.includes(track))) {
      throw new HttpError(409, 'TRACKS_CHANGED', 'The track list has changed. Refresh and try again.')
    }
    next = change.tracks
  } else {
    const index = tracks.indexOf(change.track)
    if (index < 0) throw new HttpError(409, 'TRACKS_CHANGED', 'This track has changed. Refresh and try again.')
    next = [...tracks]
    if (change.action === 'rename') next[index] = change.name
    else next.splice(index, 1)
  }

  const validated = eventTracksSchema.safeParse(next)
  if (!validated.success) {
    throw new HttpError(400, 'INVALID_EVENT_TRACKS', validated.error.issues[0]?.message ?? 'Check the track names.')
  }

  if (change.action === 'rename' || change.action === 'delete') {
    const teams = await db.team.findMany({ where: { competitionId: event.id }, select: { id: true, registration: true } })
    const key = trackKey(change.track)
    for (const { id, registration } of teams) {
      if (!registration || typeof registration !== 'object' || Array.isArray(registration)) continue
      if (typeof registration.track !== 'string' || trackKey(registration.track) !== key) continue
      if (change.action === 'delete') {
        throw new HttpError(409, 'TRACK_IN_USE', 'This track is assigned to teams. Move those teams to another track before deleting it.')
      }
      if (registration.track !== change.name) await db.team.update({
        where: { id, competitionId: event.id }, data: { registration: { ...registration, track: change.name } },
      })
    }
  }

  return db.competition.update({ where: { id: event.id }, data: { tracks: validated.data } })
}
