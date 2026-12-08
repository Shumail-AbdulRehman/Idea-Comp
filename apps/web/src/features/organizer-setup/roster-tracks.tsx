import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useId, useRef, useState } from 'react'
import type { Setup } from '@pitchrank/contracts/configuration'
import { eventTrackChangeSchema, MAX_EVENT_TRACKS, trackKey, type EventTrackChange } from '@pitchrank/contracts/tracks'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { TrackNameInput } from '../event-tracks/track-name-input'
import type { Update } from './setup'

export function RosterTracks({ data, update, onClose }: { data: Setup; update: Update; onClose: () => void }) {
  const { tracks, status } = data.competition
  const editable = status !== 'COMPLETED'
  const [draft, setDraft] = useState('')
  const [rename, setRename] = useState<{ track: string; name: string }>()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<{ action: EventTrackChange['action']; message: string }>()
  const addInput = useRef<HTMLInputElement>(null)
  const focusRenameInput = useCallback((input: HTMLInputElement | null) => {
    input?.focus()
    input?.select()
  }, [])
  const renameId = useId()
  const usage = new Map<string, number>()
  for (const team of data.teams) {
    const track = team.registration?.track
    if (track) {
      const key = trackKey(track)
      usage.set(key, (usage.get(key) ?? 0) + 1)
    }
  }

  async function save(change: EventTrackChange) {
    if (pending || !editable) return
    const parsed = eventTrackChangeSchema.safeParse(change)
    if (!parsed.success) {
      setError({ action: change.action, message: parsed.error.issues[0]?.message ?? 'Check the track details.' })
      return
    }
    setPending(true)
    setError(undefined)
    try {
      await update('/tracks', 'PATCH', parsed.data)
      if (change.action === 'add') setDraft('')
      if (change.action === 'rename') setRename(undefined)
      if (change.action === 'add' || change.action === 'rename') requestAnimationFrame(() => addInput.current?.focus())
    } catch (failure) {
      setError({ action: change.action, message: failure instanceof Error ? failure.message : 'Could not update the tracks.' })
    } finally {
      setPending(false)
    }
  }

  function move(position: number, offset: number) {
    const next = [...tracks]
    const track = next[position]
    if (track === undefined) return
    next.splice(position, 1)
    next.splice(position + offset, 0, track)
    void save({ action: 'reorder', tracks: next })
  }

  return <Dialog title="Event tracks" pending={pending} onClose={onClose}
    actions={<Button variant="secondary" size="large" type="button" disabled={pending} onClick={onClose}>Done</Button>}>
    <div className="pr-roster-dialog-fields">
      {editable ? <TrackNameInput label="Track name" value={draft} inputRef={addInput}
        disabled={pending || tracks.length >= MAX_EVENT_TRACKS} error={error?.action === 'add' ? error.message : undefined}
        onChange={name => { setDraft(name); setError(undefined) }} onAdd={() => void save({ action: 'add', name: draft })} />
        : <p className="pr-track-note">Read only. This event is closed.</p>}
      {editable && tracks.length >= MAX_EVENT_TRACKS && <p className="pr-track-note">An event can have up to 30 tracks.</p>}
      {(error?.action === 'delete' || error?.action === 'reorder') && <p className="pr-error" role="alert">{error.message}</p>}
      {tracks.length ? <ol className="pr-track-list" aria-label="Track order">
        {tracks.map((track, index) => {
          const count = usage.get(trackKey(track)) ?? 0
          const reasonId = renameId + '-used-' + index
          return <li className="pr-track-row" key={track}>
            {editable && rename?.track === track ? <form className="pr-track-fields" onSubmit={event => {
              event.preventDefault()
              void save({ action: 'rename', track, name: rename.name })
            }}>
              <label className="pr-field">Rename {track}
                <input value={rename.name} maxLength={160} disabled={pending} autoComplete="off"
                  ref={focusRenameInput}
                  aria-invalid={error?.action === 'rename' || undefined}
                  aria-describedby={error?.action === 'rename' ? renameId : undefined}
                  onChange={event => { setRename({ track, name: event.target.value }); setError(undefined) }} />
              </label>
              {error?.action === 'rename' && <p id={renameId} className="pr-error" role="alert">{error.message}</p>}
              <div className="pr-track-actions">
                <Button type="submit" disabled={pending || !rename.name.trim() || rename.name.trim() === track}>{pending ? 'Saving…' : 'Save name'}</Button>
                <Button type="button" variant="secondary" disabled={pending} onClick={() => {
                  setRename(undefined)
                  setError(undefined)
                }}>Cancel</Button>
              </div>
            </form> : <div className="pr-track-row-head">
              <strong>{track}</strong>
              {editable && <div className="pr-track-actions">
                <Button type="button" variant="quiet" className="pr-track-icon" aria-label={'Move ' + track + ' up'} title="Move up"
                  disabled={pending || index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} aria-hidden="true" /></Button>
                <Button type="button" variant="quiet" className="pr-track-icon" aria-label={'Move ' + track + ' down'} title="Move down"
                  disabled={pending || index === tracks.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} aria-hidden="true" /></Button>
                <Button type="button" variant="quiet" className="pr-track-icon" aria-label={'Rename ' + track} title="Rename"
                  disabled={pending} onClick={() => { setRename({ track, name: track }); setError(undefined) }}><Pencil size={16} aria-hidden="true" /></Button>
                <Button type="button" variant="quiet" className="pr-track-icon" aria-label={'Delete ' + track} title="Delete"
                  aria-describedby={count ? reasonId : undefined} disabled={pending || count > 0}
                  onClick={() => void save({ action: 'delete', track })}><Trash2 size={16} aria-hidden="true" /></Button>
              </div>}
            </div>}
            {count > 0 && <p id={reasonId} className="pr-track-note">
              Used by {count} {count === 1 ? 'team' : 'teams'}.{editable && ' Move those teams to another track to delete this one.'}
            </p>}
          </li>
        })}
      </ol> : <p className="pr-track-note">No tracks have been added.</p>}
    </div>
  </Dialog>
}
