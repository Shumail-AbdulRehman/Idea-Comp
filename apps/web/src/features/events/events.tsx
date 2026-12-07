import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Archive, ArrowRight, Check, ChevronRight, CircleAlert, Lock, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createEventInput, type EventSummary } from '@pitchrank/contracts/events'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { eventPaths, useCreateEvent } from '../organizer-event/event-api'
import { MakeCurrentDialog } from '../presentation/organizer-frame'
import './events.css'

const eventDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

function eventDetails(event: EventSummary) {
  const date = event.completedAt
    ? 'Closed ' + eventDate.format(new Date(event.completedAt))
    : event.createdAt && 'Created ' + eventDate.format(new Date(event.createdAt))
  return [event.edition, date].filter(Boolean).join(' · ')
}

function CurrentEvent({ event }: { event: EventSummary }) {
  const titleId = useId()
  return <section className="pr-events-current" aria-labelledby={titleId}>
    <div>
      <div className="pr-events-current-cue">
        <span>Current event</span>
        <EventStatus status={event.status} />
      </div>
      <h2 id={titleId}>{event.name}</h2>
      {event.edition && <p className="pr-events-edition">{event.edition}</p>}
      <dl className="pr-events-facts">
        <div><dt>Teams</dt><dd>{event.activeTeamCount}<small> active of {event.teamCount}</small></dd></div>
        <div><dt>Judges</dt><dd>{event.judgeCount}</dd></div>
        <div><dt>Criteria</dt><dd>{event.activeCriterionCount}</dd></div>
        <div><dt>Ballots</dt><dd>{event.submittedBallots}<small> of {event.requiredBallots}</small></dd></div>
      </dl>
    </div>
    <Button asChild variant="secondary" className="pr-events-control">
      <Link to={eventPaths(event.id).controlRoom}>Open control room <ArrowRight size={16} aria-hidden="true" /></Link>
    </Button>
  </section>
}

function EventStatus({ status }: { status: EventSummary['status'] }) {
  if (status === 'COMPLETED') return <Badge tone="ok"><Check size={13} aria-hidden="true" /> Completed</Badge>
  if (status === 'JUDGING') return <Badge tone="live" dot>Judging open</Badge>
  return <Badge>Setup</Badge>
}

function OtherEvents({ events, switchLocked, onMakeCurrent }: {
  events: EventSummary[]
  switchLocked: boolean
  onMakeCurrent: (event: EventSummary) => void
}) {
  return <Panel className="pr-events-other" padded={false} heading="Other events"
    action={<p className="pr-events-readonly">Completed events are read-only</p>}>
    <ul className="pr-events-list" role="list">
      {events.map(event => {
        const nameId = 'pr-event-name-' + event.id
        const detailsId = 'pr-event-details-' + event.id
        const switchHintId = 'pr-event-switch-' + event.id
        return <li key={event.id}>
          <div className="pr-events-row-name">
            <Link to={eventPaths(event.id).controlRoom} aria-labelledby={nameId} aria-describedby={detailsId}>
              <span>
                <strong id={nameId}>{event.name}</strong>
                <small id={detailsId}>{eventDetails(event)}</small>
              </span>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div><EventStatus status={event.status} /></div>
          <div className="pr-events-row-count"><strong>{event.activeTeamCount}</strong><small>teams</small></div>
          <div className="pr-events-row-count"><strong>{event.activeCriterionCount}</strong><small>criteria</small></div>
          <div className="pr-events-row-winner">
            {event.winnerTeamName ? <><small>Winner</small><strong>{event.winnerTeamName}</strong></>
              : <small>{event.status === 'COMPLETED' ? 'No winner' : 'Not judged yet'}</small>}
          </div>
          <div className="pr-events-row-actions">
            {event.status === 'SETUP' && <>
              <Button type="button" variant="secondary" aria-describedby={switchLocked ? switchHintId : undefined}
                onClick={() => onMakeCurrent(event)}>Make current</Button>
              {switchLocked && <small id={switchHintId} className="pr-events-switch-hint">
                <Lock size={12} aria-hidden="true" /> After judging closes
              </small>}
            </>}
          </div>
        </li>
      })}
    </ul>
  </Panel>
}

function copySourceLabel(event: EventSummary) {
  const count = event.activeCriterionCount
  const criteria = count === 1 ? 'criterion' : 'criteria'
  const range = event.highestCriterionPoints == null ? '' : ` · 1–${event.highestCriterionPoints}`
  return `${event.name} · ${count} ${criteria}${range}`
}

function NewEvent({ events, csrfToken, onClose }: {
  events: EventSummary[]
  csrfToken: string
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  const nameId = useId()
  const nameErrorId = useId()
  const copyId = useId()
  const noneId = useId()
  const firstSource = events.find(event => event.status === 'COMPLETED') ?? events[0]
  const [source, setSource] = useState<'copy' | 'none'>(firstSource ? 'copy' : 'none')
  const [copyEventId, setCopyEventId] = useState(firstSource?.id ?? '')
  const [nameError, setNameError] = useState('')
  const create = useCreateEvent(csrfToken)
  const navigate = useNavigate()

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    cancel.current?.focus()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (create.isPending) return
    const form = new FormData(event.currentTarget)
    const input = createEventInput.safeParse({
      name: form.get('name'),
      edition: String(form.get('edition')).trim() || undefined,
      criteriaSource: source === 'copy' ? { type: 'copy', eventId: copyEventId } : { type: 'none' },
    })
    if (!input.success) {
      setNameError('Enter an event name.')
      nameField.current?.focus()
      return
    }
    create.mutate(input.data, { onSuccess: created => {
      dialog.current?.close()
      void navigate(eventPaths(created.id).criteria)
    } })
  }

  return (
    <dialog ref={dialog} className="pr-dialog pr-events-dialog pr-events-create" aria-labelledby={titleId}
      aria-describedby={descriptionId} onClose={onClose}
      onCancel={event => { if (create.isPending) event.preventDefault() }}>
      <form onSubmit={submit} noValidate>
        <header>
          <h2 id={titleId}>New event</h2>
          <p id={descriptionId}>New events start in Setup. Add judges and teams inside the event.</p>
        </header>
        <div className="pr-field">
          <label htmlFor={nameId}>Event name</label>
          <input id={nameId} ref={nameField} name="name" maxLength={120} required autoComplete="off" disabled={create.isPending}
            aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? nameErrorId : undefined}
            onChange={() => setNameError('')} />
          {nameError && <span id={nameErrorId} className="pr-events-field-error" role="alert">
            <CircleAlert size={14} aria-hidden="true" /> {nameError}
          </span>}
        </div>
        <label className="pr-field"><span>Edition or track <small>optional</small></span>
          <input name="edition" placeholder="e.g. Software entry" maxLength={120} disabled={create.isPending} />
        </label>
        <fieldset className="pr-events-source" disabled={create.isPending}>
          <legend>Judging criteria</legend>
          {events.length > 0 && <div className="pr-events-choice">
            <label htmlFor={copyId}>
              <input id={copyId} type="radio" name="criteria-source" checked={source === 'copy'} onChange={() => setSource('copy')} />
              <span><strong>Copy from an earlier event</strong><small>Edit them afterwards in Criteria.</small></span>
            </label>
            {source === 'copy' && <select aria-label="Copy criteria from" value={copyEventId}
              onChange={event => setCopyEventId(event.target.value)}>
              {events.map(event => <option key={event.id} value={event.id}>{copySourceLabel(event)}</option>)}
            </select>}
          </div>}
          <div className="pr-events-choice">
            <label htmlFor={noneId}>
              <input id={noneId} type="radio" name="criteria-source" checked={source === 'none'} onChange={() => setSource('none')} />
              <span><strong>Start with none</strong><small>Add each criterion yourself.</small></span>
            </label>
          </div>
        </fieldset>
        {create.error && <p role="alert" className="pr-error">{create.error.message}</p>}
        {create.isPending && <p role="status">Creating your event…</p>}
        <div className="pr-dialog-actions">
          <Button ref={cancel} type="button" variant="secondary" disabled={create.isPending} onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button type="submit" disabled={create.isPending}>{create.isPending ? 'Creating event…' : 'Create event'}</Button>
        </div>
      </form>
    </dialog>
  )
}

export function EventsPage({ events, currentEvent, csrfToken }: {
  events: EventSummary[]
  currentEvent?: EventSummary
  csrfToken: string
}) {
  const [target, setTarget] = useState<EventSummary>()
  const [creating, setCreating] = useState(false)
  const otherEvents = events.filter(event => !event.isCurrent)
  const hasEvents = events.length > 0
  const newEventTrigger = <Button type="button" className="pr-events-new-trigger" onClick={() => setCreating(true)}>
    <Plus size={16} aria-hidden="true" /> New event
  </Button>

  return <div className="pr-events">
    <PageHead title="Events" help={hasEvents && 'Judges sign in to the current event.'}
      action={hasEvents && newEventTrigger} />
    {currentEvent && <CurrentEvent event={currentEvent} />}
    {otherEvents.length > 0 && <OtherEvents events={otherEvents} switchLocked={currentEvent?.status === 'JUDGING'}
      onMakeCurrent={setTarget} />}
    {!hasEvents && <Panel className="pr-events-empty" padded={false} aria-label="No events yet">
      <span className="pr-events-empty-icon"><Archive size={22} aria-hidden="true" /></span>
      <h2>No events yet</h2>
      <p>Create your first event, then add its judges, teams and criteria.</p>
      {newEventTrigger}
    </Panel>}
    {creating && <NewEvent events={events} csrfToken={csrfToken} onClose={() => setCreating(false)} />}
    {target && <MakeCurrentDialog target={target} currentEvent={currentEvent} csrfToken={csrfToken}
      onClose={() => setTarget(undefined)} />}
  </div>
}
