import { z } from 'zod'

export const MAX_EVENT_TRACKS = 30
export const trackNameSchema = z.string().trim().min(1, 'Enter a track name.').max(160, 'Use 160 characters or fewer.')

export function trackKey(name: string) {
  return name.trim().toLowerCase()
}

export function findTrackName(tracks: readonly string[], name: string) {
  return tracks.find(track => trackKey(track) === trackKey(name))
}

export const eventTracksSchema = z.array(trackNameSchema).max(MAX_EVENT_TRACKS, 'An event can have up to 30 tracks.')
  .refine(tracks => new Set(tracks.map(trackKey)).size === tracks.length, 'Track names must be unique.')

export const eventTrackChangeSchema = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('add'), name: trackNameSchema }),
  z.strictObject({ action: z.literal('rename'), track: trackNameSchema, name: trackNameSchema }),
  z.strictObject({ action: z.literal('delete'), track: trackNameSchema }),
  z.strictObject({ action: z.literal('reorder'), tracks: eventTracksSchema }),
])

export type EventTrackChange = z.infer<typeof eventTrackChangeSchema>
