import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, Lock, Plus, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import {
  addCriterionInput, criteriaViewSchema, MAX_CRITERION_MAX_POINTS, MIN_CRITERION_MAX_POINTS,
  type AddCriterionInput, type CriteriaEditMode, type Criterion, type EditCriterionInput,
} from '@pitchrank/contracts/criteria'
import { jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { Drawer } from '../../shared/ui/drawer'
import { PageState } from '../../shared/ui/page-state'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { eventSummaryKey, eventsListKey } from '../organizer-event/event-api'
import './criteria.css'

const pointOptions = Array.from(
  { length: MAX_CRITERION_MAX_POINTS - MIN_CRITERION_MAX_POINTS + 1 },
  (_, index) => MIN_CRITERION_MAX_POINTS + index,
)
type CriterionWrite =
  | { method: 'POST'; input: AddCriterionInput }
  | { method: 'PATCH'; id: string; input: EditCriterionInput }
  | { method: 'PUT'; input: { criterionIds: string[] } }
  | { method: 'DELETE'; id: string }

function writePath(path: string, change: CriterionWrite) {
  if (change.method === 'POST') return path
  if (change.method === 'PUT') return path + '/order'
  return path + '/' + encodeURIComponent(change.id)
}

function CriterionDrawer({ criterion, mode, order, count, pending, error, onClose, onSave, onMove, onRemove }: {
  criterion?: Criterion
  mode: CriteriaEditMode
  order: number
  count: number
  pending: boolean
  error: Error | null
  onClose: () => void
  onSave: (change: CriterionWrite) => void
  onMove: (offset: -1 | 1) => void
  onRemove: () => void
}) {
  const [maxPoints, setMaxPoints] = useState(criterion?.maxPoints ?? 5)
  const formId = useId()
  const hintId = useId()
  const nameField = useRef<HTMLInputElement>(null)
  const title = criterion ? (mode === 'full' ? 'Edit ' : 'Edit wording of ') + criterion.name : 'Add criterion'
  useEffect(() => { nameField.current?.focus() }, [])
  const boundary = count === 1 ? 'Only criterion' : order === 1 ? 'First criterion' : order === count ? 'Last criterion' : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || mode === 'none') return
    const data = new FormData(event.currentTarget)
    const input = addCriterionInput.safeParse({
      name: data.get('name'),
      description: String(data.get('description')).trim() || null,
      maxPoints,
    })
    if (!input.success) {
      nameField.current?.setCustomValidity('Enter a criterion name.')
      nameField.current?.reportValidity()
      return
    }
    const { name, description } = input.data
    if (criterion) onSave({ method: 'PATCH', id: criterion.id, input: mode === 'full' ? input.data : { name, description } })
    else if (mode === 'full') onSave({ method: 'POST', input: input.data })
  }

  return <Drawer title={title} pending={pending} onClose={onClose} actions={<>
    {mode === 'full' && criterion && <Button variant="quiet" size="large" type="button" disabled={pending}
      onClick={onRemove}><Trash2 size={16} aria-hidden="true" />Remove</Button>}
    <div className="pr-criteria-actions">
      <Button type="button" variant="secondary" size="large" disabled={pending} onClick={onClose}>Cancel</Button>
      <Button type="submit" form={formId} size="large" disabled={pending}>{pending ? 'Saving…' : 'Save'}</Button>
    </div>
  </>}>
    <form id={formId} className="pr-criteria-form" aria-label={criterion ? 'Edit ' + criterion.name : 'New criterion'} onSubmit={submit}>
      <label className="pr-field">Name
        <input ref={nameField} name="name" required maxLength={160} defaultValue={criterion?.name}
          disabled={pending} onChange={event => event.currentTarget.setCustomValidity('')} />
      </label>
      <label className="pr-field">What judges look for
        <textarea name="description" rows={4} maxLength={400} defaultValue={criterion?.description ?? ''} disabled={pending} />
      </label>
      {mode === 'full' && <>
        <label className="pr-field">Highest score
          <select aria-describedby={hintId} value={maxPoints} disabled={pending} onChange={event => setMaxPoints(Number(event.target.value))}>
            {pointOptions.map(points => <option key={points}>{points}</option>)}
          </select>
        </label>
        <p id={hintId}>Judges pick a whole number from 1 to {maxPoints}.</p>
        {criterion && <div className="pr-criteria-order">
          <p>Order {order} of {count}{boundary && ' · ' + boundary}</p>
          <div className="pr-criteria-actions">
            <Button type="button" variant="secondary" size="large" disabled={pending || order === 1}
              onClick={() => onMove(-1)}><ChevronUp size={16} aria-hidden="true" />Move up</Button>
            <Button type="button" variant="secondary" size="large" disabled={pending || order === count}
              onClick={() => onMove(1)}><ChevronDown size={16} aria-hidden="true" />Move down</Button>
          </div>
        </div>}
      </>}
      {error && <p role="alert" className="pr-error">{error.message}</p>}
    </form>
  </Drawer>
}

export function CriteriaPage({ eventId, csrfToken }: { eventId: string; csrfToken: string }) {
  const path = '/organizer/criteria/' + encodeURIComponent(eventId)
  const queryKey = ['organizer-criteria', eventId]
  const client = useQueryClient()
  const [editing, setEditing] = useState<string>()
  const [removing, setRemoving] = useState(false)
  const addTrigger = useRef<HTMLButtonElement>(null)
  const query = useQuery({
    queryKey, queryFn: ({ signal }) => request(path, criteriaViewSchema, { signal }), retry: false, ...eventRefresh,
  })
  const change = useMutation({
    mutationFn: (write: CriterionWrite) => request(
      writePath(path, write), criteriaViewSchema, jsonRequest(write.method, 'input' in write ? write.input : undefined, csrfToken),
    ),
    onSuccess: async (next, write) => {
      await client.cancelQueries({ queryKey, exact: true })
      client.setQueryData(queryKey, next)
      if (write.method !== 'PUT') {
        setEditing(undefined)
        setRemoving(false)
        if (write.method === 'POST' || write.method === 'DELETE') requestAnimationFrame(() => addTrigger.current?.focus())
        void client.invalidateQueries({ queryKey: eventsListKey })
        void client.invalidateQueries({ queryKey: eventSummaryKey(eventId) })
      }
    },
    onError: () => { void query.refetch() },
  })

  function openEditor(id: string) {
    change.reset()
    setEditing(id)
  }

  return <PageState query={query} page="criteria" label="Loading criteria" errorTitle="Could not load criteria">
    {({ criteria, editable, maximumPerJudge }) => {
      const full = editable === 'full'
      const canEdit = editable !== 'none'
      const index = criteria.findIndex(criterion => criterion.id === editing)
      const selected = criteria[index]
      const add = <Button type="button" size="large" ref={addTrigger} onClick={() => openEditor('new')}>
        <Plus size={16} aria-hidden="true" />Add criterion
      </Button>
      return <div className="pr-criteria-page">
        <PageHead title="Criteria" help={`${criteria.length} ${criteria.length === 1 ? 'criterion' : 'criteria'}. Each judge gives up to ${maximumPerJudge} points per team.`}
          action={full && criteria.length > 0 && add} />
        {!full && <p className="pr-criteria-note"><Lock size={16} aria-hidden="true" />
          {canEdit ? <span><strong>Judging is open.</strong> You can fix names and descriptions. Order and scale are locked until judging closes.</span>
            : 'Read only. This event is closed.'}</p>}
        {criteria.length ? <ol className="pr-panel pr-criteria-list" aria-label="Scorecard criteria">
          {criteria.map((criterion, position) => <li key={criterion.id} className="pr-criteria-row">
            <span className="pr-criteria-number" aria-hidden="true">{String(position + 1).padStart(2, '0')}</span>
            <div className="pr-criteria-text"><h2>{criterion.name}</h2>{criterion.description && <p>{criterion.description}</p>}</div>
            <div className="pr-criteria-scale" role="group" aria-label={`Scored 1 to ${criterion.maxPoints}`}>
              {Array.from({ length: criterion.maxPoints }, (_, i) => <span key={i}>{i + 1}</span>)}
            </div>
            {canEdit && <Button type="button" variant="quiet" size="large" aria-label={(full ? 'Edit ' : 'Edit wording of ') + criterion.name}
              onClick={() => openEditor(criterion.id)}>{full ? 'Edit' : 'Edit wording'}</Button>}
          </li>)}
        </ol> : <Panel className="pr-criteria-empty" aria-label="No criteria yet">
          <span className="pr-criteria-empty-count">0</span><h2>No criteria yet</h2>
          {full && <><p>Add the first criterion judges will score.</p>{add}</>}
        </Panel>}
        {canEdit && (selected || full && editing === 'new') && <CriterionDrawer key={editing} criterion={selected} mode={editable}
          order={index + 1} count={criteria.length} pending={change.isPending} error={removing ? null : change.error}
          onClose={() => setEditing(undefined)} onSave={change.mutate} onRemove={() => { change.reset(); setRemoving(true) }}
          onMove={offset => {
            const ids = criteria.map(criterion => criterion.id)
            const neighbor = ids[index + offset]
            if (!selected || !neighbor || change.isPending) return
            ids[index] = neighbor
            ids[index + offset] = selected.id
            change.mutate({ method: 'PUT', input: { criterionIds: ids } })
          }} />}
        {full && removing && selected && <Dialog title={`Remove ${selected.name}?`} pending={change.isPending}
          onClose={() => { setRemoving(false); change.reset() }} actions={<>
            <Button type="button" variant="secondary" size="large" disabled={change.isPending}
              onClick={() => { setRemoving(false); change.reset() }}>Cancel</Button>
            <Button type="button" variant="danger" size="large" disabled={change.isPending}
              onClick={() => change.mutate({ method: 'DELETE', id: selected.id })}>Remove criterion</Button>
          </>}>
          <p>This removes the criterion from the scorecard.</p>
          {change.error && <p role="alert" className="pr-error">{change.error.message}</p>}
        </Dialog>}
      </div>
    }}
  </PageState>
}
