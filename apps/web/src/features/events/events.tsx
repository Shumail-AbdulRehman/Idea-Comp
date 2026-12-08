import { useId, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, ChevronRight, Plus, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createEventInput, type EventSummary } from '@pitchrank/contracts/events'
import { eventTracksSchema, MAX_EVENT_TRACKS } from '@pitchrank/contracts/tracks'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { TrackNameInput } from '../event-tracks/track-name-input'
import { eventPaths, useCreateEvent } from '../organizer-event/event-api'
import './events.css'

const eventDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })
const startDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

function eventDetails(event: EventSummary) {
  const date = event.completedAt
    ? 'Closed ' + eventDate.format(new Date(event.completedAt))
    : event.createdAt && 'Created ' + eventDate.format(new Date(event.createdAt))
  return [event.edition, date].filter(Boolean).join(' · ')
}

function EventStatus({ status }: { status: EventSummary['status'] }) {
  if (status === 'COMPLETED') return <Badge tone="ok">Closed</Badge>
  if (status === 'JUDGING') return <Badge tone="live" dot>Judging</Badge>
  return <Badge>Setup</Badge>
}

function CurrentEvent({ event }: { event: EventSummary }) {
  const titleId = useId()
  const action = { SETUP: 'Open setup', JUDGING: 'Open control room', COMPLETED: 'Open results' }[event.status]
  return <section className="pr-events-current" aria-labelledby={titleId}>
    <div>
      <div className="pr-events-current-cue">
        <Badge tone="stage">Current event</Badge>
        <EventStatus status={event.status} />
      </div>
      <h2 id={titleId}>{event.name}</h2>
      <p className="pr-events-edition">{[
        event.edition, event.startedAt && 'Started ' + startDate.format(new Date(event.startedAt)),
      ].filter(Boolean).join(' · ')}</p>
      <dl className="pr-events-facts">
        <div><dt>Teams</dt><dd>{event.activeTeamCount}<small> active of {event.teamCount}</small></dd></div>
        <div><dt>Judges</dt><dd>{event.judgeCount}</dd></div>
        <div><dt>Criteria</dt><dd>{event.activeCriterionCount}</dd></div>
        <div><dt>Ballots</dt><dd>{event.submittedBallots}<small> of {event.requiredBallots}</small></dd></div>
      </dl>
    </div>
    <Button asChild variant="secondary" size="large" className="pr-events-control">
      <Link to={eventPaths(event.id).controlRoom}>{action} <ArrowRight size={16} aria-hidden="true" /></Link>
    </Button>
  </section>
}

function Outcome({ event }: { event: EventSummary }) {
  if (event.status === 'COMPLETED') return event.winnerTeamName
    ? <>Winner <strong>{event.winnerTeamName}</strong></>
    : 'No winner'
  if (event.status === 'JUDGING') return `${event.submittedBallots} of ${event.requiredBallots} ballots`
  return event.judgeCount ? 'Ready to judge' : 'Needs judges'
}

function AllEvents({ events }: { events: EventSummary[] }) {
  return <Panel className="pr-events-all" padded={false} heading="All events"
    action={<span>Closed events are read only</span>}>
    <table className="pr-data-table pr-events-table" aria-label="All events">
      <thead><tr>
        <th scope="col">Event</th><th scope="col">Stage</th>
        <th scope="col">Teams</th><th scope="col">Judges</th><th scope="col">Outcome</th><td />
      </tr></thead>
      <tbody>{events.map(event => <tr key={event.id}>
        <th scope="row">
          <Link to={eventPaths(event.id).controlRoom}>{event.name}</Link>
          {event.isCurrent && <Badge tone="stage">Current</Badge>}
          <small>{eventDetails(event)}</small>
        </th>
        <td><EventStatus status={event.status} /></td>
        <td>{event.activeTeamCount}</td><td>{event.judgeCount}</td>
        <td><Outcome event={event} /></td>
        <td><ChevronRight size={16} aria-hidden="true" /></td>
      </tr>)}</tbody>
    </table>
  </Panel>
}

function NewEvent({ events, csrfToken, onClose }: {
  events: EventSummary[]
  csrfToken: string
  onClose: () => void
}) {
  const formId = useId()
  const errorId = useId()
  const nameField = useRef<HTMLInputElement>(null)
  const trackField = useRef<HTMLInputElement>(null)
  const [nameError, setNameError] = useState(false)
  const [tracks, setTracks] = useState<string[]>([])
  const [trackName, setTrackName] = useState('')
  const [trackError, setTrackError] = useState('')
  const create = useCreateEvent(csrfToken)
  const navigate = useNavigate()
  const firstSource = events.find(event => event.status === 'COMPLETED') ?? events[0]

  function withDraftTrack() {
    const result = eventTracksSchema.safeParse(trackName.trim() ? [...tracks, trackName] : tracks)
    if (result.success) return result.data
    setTrackError(result.error.issues[0]?.message ?? 'Check the event tracks.')
    trackField.current?.focus()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (create.isPending) return
    const form = new FormData(event.currentTarget)
    const copyEventId = form.get('criteria')
    const eventTracks = withDraftTrack()
    if (!eventTracks) return
    const input = createEventInput.safeParse({
      name: form.get('name'),
      edition: String(form.get('edition')).trim() || undefined,
      ...(eventTracks.length ? { tracks: eventTracks } : {}),
      criteriaSource: copyEventId ? { type: 'copy', eventId: copyEventId } : { type: 'none' },
    })
    if (!input.success) {
      setNameError(true)
      nameField.current?.focus()
      return
    }
    create.mutate(input.data, { onSuccess: created => {
      onClose()
      void navigate(eventPaths(created.id).controlRoom)
    } })
  }

  return <Dialog title="New event" pending={create.isPending} onClose={onClose} actions={<>
    <Button variant="secondary" size="large" type="button" disabled={create.isPending} onClick={onClose}>Cancel</Button>
    <Button size="large" type="submit" form={formId} disabled={create.isPending}>{create.isPending ? 'Creating event…' : 'Create event'}</Button>
  </>}>
    <form className="pr-events-create" id={formId} onSubmit={submit} noValidate>
      <label className="pr-field">Event name
        <input ref={nameField} name="name" maxLength={120} required autoComplete="off" disabled={create.isPending}
          aria-invalid={nameError || undefined} aria-describedby={nameError ? errorId : undefined}
          onChange={() => setNameError(false)} />
      </label>
      {nameError && <p id={errorId} className="pr-error" role="alert">Enter an event name.</p>}
      <label className="pr-field">Edition (optional)
        <input name="edition" maxLength={120} disabled={create.isPending} />
      </label>
      <label className="pr-field">Judging criteria
        <select name="criteria" defaultValue={firstSource?.id ?? ''} disabled={create.isPending}>
          {events.map(event => <option key={event.id} value={event.id}>
            Copy from {event.name} ({event.activeCriterionCount} {event.activeCriterionCount === 1 ? 'criterion' : 'criteria'})
          </option>)}
          <option value="">Start with no criteria</option>
        </select>
      </label>
      <TrackNameInput label="Tracks (optional)" value={trackName} inputRef={trackField} error={trackError}
        disabled={create.isPending || tracks.length >= MAX_EVENT_TRACKS}
        onChange={value => { setTrackName(value); setTrackError('') }} onAdd={() => {
          const next = withDraftTrack()
          if (!next) return
          setTracks(next)
          setTrackName('')
          trackField.current?.focus()
        }} />
      {tracks.length > 0 && <ul aria-label="Event tracks" className="pr-track-chips">
        {tracks.map(track => <li key={track}><span>{track}</span>
          <Button type="button" variant="quiet" className="pr-track-icon" aria-label={'Remove ' + track} disabled={create.isPending}
            onClick={() => { setTracks(tracks.filter(name => name !== track)); setTrackError('') }}><X size={16} aria-hidden="true" /></Button>
        </li>)}
      </ul>}
      {tracks.length === MAX_EVENT_TRACKS && <p className="pr-track-note">An event can have up to 30 tracks.</p>}
      {create.error && <p role="alert" className="pr-error">{create.error.message}</p>}
    </form>
  </Dialog>
}

export function EventsPage({ events, currentEvent, csrfToken }: {
  events: EventSummary[]
  currentEvent?: EventSummary
  csrfToken: string
}) {
  const [creating, setCreating] = useState(false)
  const emptyHeading = events.length ? 'No current event' : 'No events yet'
  const newEventTrigger = <Button type="button" size="large" onClick={() => setCreating(true)}>
    <Plus size={16} aria-hidden="true" /> New event
  </Button>

  return <div className="pr-events">
    <PageHead title="Events" help="Judges can only sign in to the current event."
      action={currentEvent && newEventTrigger} />
    {currentEvent ? <CurrentEvent event={currentEvent} /> : <Panel className="pr-events-empty" aria-label={emptyHeading}>
      <h2>{emptyHeading}</h2>
      <p>{events.length ? 'Open an existing event to make it current, or create a new event.' : 'Create an event to add judges, teams and criteria.'}</p>
      {newEventTrigger}
    </Panel>}
    {events.length > 0 && <AllEvents events={events} />}
    {creating && <NewEvent events={events} csrfToken={csrfToken} onClose={() => setCreating(false)} />}
  </div>
}
