import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, ClipboardList, Lock, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import {
  addCriterionInput, criteriaViewSchema, MAX_CRITERION_MAX_POINTS, MIN_CRITERION_MAX_POINTS,
  type AddCriterionInput, type CriteriaEditMode, type Criterion, type EditCriterionInput,
} from '@pitchrank/contracts/criteria'
import { jsonRequest, request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { LoadingPage } from '../../shared/ui/loading'
import { Panel } from '../../shared/ui/panel'
import { PageHead } from '../../shared/ui/page-head'
import { eventSummaryKey, eventsListKey } from '../organizer-event/event-api'
import { ReadingState } from '../session/judge-frame'
import './criteria.css'

const pointOptions = Array.from(
  { length: MAX_CRITERION_MAX_POINTS - MIN_CRITERION_MAX_POINTS + 1 },
  (_, index) => MIN_CRITERION_MAX_POINTS + index,
)
const defaultMaxPoints = 5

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

function CriterionNumber({ number }: { number: number }) {
  return <span className="pr-criteria-number" aria-hidden="true">{String(number).padStart(2, '0')}</span>
}

function CriterionForm({ criterion, number, mode, pending, error, onCancel, onSave }: {
  criterion?: Criterion
  number: number
  mode: CriteriaEditMode
  pending: boolean
  error: Error | null
  onCancel: () => void
  onSave: (change: CriterionWrite) => void
}) {
  const [maxPoints, setMaxPoints] = useState(criterion?.maxPoints ?? defaultMaxPoints)
  const hintId = useId()
  const nameField = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const input = nameField.current
    if (!input) return
    input.setSelectionRange(0, 0)
    input.focus()
    input.scrollLeft = 0
  }, [])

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
    if (criterion) {
      onSave({ method: 'PATCH', id: criterion.id, input: mode === 'full' ? input.data : { name, description } })
    } else if (mode === 'full') {
      onSave({ method: 'POST', input: input.data })
    }
  }

  return <>
    <CriterionNumber number={number} />
    <form className="pr-criteria-form" aria-label={criterion ? 'Edit ' + criterion.name : 'New criterion'} onSubmit={submit}>
      <label className="pr-field">Name
        <input ref={nameField} name="name" required maxLength={160} defaultValue={criterion?.name}
          disabled={pending} onChange={event => event.currentTarget.setCustomValidity('')} />
      </label>
      <label className="pr-field">What judges look for
        <textarea name="description" rows={2} maxLength={400} defaultValue={criterion?.description ?? ''}
          disabled={pending} />
      </label>
      {error && <p role="alert" className="pr-error">{error.message}</p>}
      {pending && <p role="status">Saving criterion…</p>}
      <div className="pr-criteria-form-footer">
        {mode === 'full' && <>
          <label className="pr-field pr-criteria-score-field">Highest score
            <select aria-describedby={hintId} value={maxPoints} disabled={pending}
              onChange={event => setMaxPoints(Number(event.target.value))}>
              {pointOptions.map(points => <option key={points}>{points}</option>)}
            </select>
          </label>
          <p id={hintId}>Judges pick a whole number from 1 to {maxPoints}.</p>
        </>}
        <div className="pr-criteria-form-actions">
          <Button type="button" variant="secondary" disabled={pending} onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save'}</Button>
        </div>
      </div>
    </form>
  </>
}

function RemoveCriterion({ criterion, pending, error, onClose, onConfirm }: {
  criterion: Criterion
  pending: boolean
  error: Error | null
  onClose: () => void
  onConfirm: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
    cancel.current?.focus()
  }, [])

  return <dialog className="pr-dialog pr-criteria-dialog" ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId}
    onClose={onClose} onCancel={event => { if (pending) event.preventDefault() }}>
    <h2 id={titleId}>Remove {criterion.name}?</h2>
    <p id={descriptionId}>This criterion will be removed from the scorecard. This can’t be undone.</p>
    {error && <p className="pr-error" role="alert">{error.message}</p>}
    {pending && <p role="status">Removing criterion…</p>}
    <div className="pr-dialog-actions">
      <Button ref={cancel} type="button" variant="secondary" disabled={pending}
        onClick={() => dialog.current?.close()}>Cancel</Button>
      <Button type="button" variant="danger" disabled={pending} onClick={onConfirm}>
        {pending ? 'Removing…' : 'Remove criterion'}
      </Button>
    </div>
  </dialog>
}

const headings = {
  full: 'Set what judges score and the order they see it.',
  wording: 'You can edit wording during judging. Scores and order are locked.',
  none: 'These criteria were used to score this completed event.',
}

export function CriteriaPage({ eventId, csrfToken, panelSize }: { eventId: string; csrfToken: string; panelSize: number }) {
  const path = '/organizer/criteria/' + encodeURIComponent(eventId)
  const queryKey = ['organizer-criteria', eventId]
  const client = useQueryClient()
  const [editing, setEditing] = useState<{ id: string } | 'new'>()
  const [removingId, setRemovingId] = useState<string>()
  const list = useRef<HTMLOListElement>(null)
  const totals = useRef<HTMLDivElement>(null)
  const previousMaximum = useRef<number | undefined>(undefined)
  const previousRows = useRef<Map<string, number> | undefined>(undefined)
  const addTrigger = useRef<HTMLButtonElement>(null)
  const emptyTitleId = useId()
  const focusAfterEdit = useRef<string | undefined>(undefined)
  const query = useQuery({
    queryKey, queryFn: ({ signal }) => request(path, criteriaViewSchema, { signal }), retry: false, ...eventRefresh,
  })
  const change = useMutation({
    mutationFn: (write: CriterionWrite) => request(
      writePath(path, write), criteriaViewSchema, jsonRequest(write.method, 'input' in write ? write.input : undefined, csrfToken),
    ),
    onSuccess: async (view, write) => {
      await client.cancelQueries({ queryKey, exact: true })
      if (write.method === 'PUT') {
        previousRows.current = new Map(Array.from(list.current?.children ?? [], row => [
          (row as HTMLElement).dataset.criterionId ?? '', row.getBoundingClientRect().top,
        ]))
      }
      if (write.method === 'POST' || write.method === 'DELETE') focusAfterEdit.current = 'add'
      if (write.method === 'PATCH') focusAfterEdit.current = write.id
      client.setQueryData(queryKey, view)
      setEditing(undefined)
      setRemovingId(undefined)
      if (write.method !== 'PUT') {
        void client.invalidateQueries({ queryKey: eventsListKey })
        void client.invalidateQueries({ queryKey: eventSummaryKey(eventId) })
      }
    },
    onError: () => { void query.refetch() },
  })
  const view = query.data
  const maximum = view?.maximumPerJudge

  useLayoutEffect(() => {
    const before = previousRows.current
    previousRows.current = undefined
    const moved = before && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (moved) {
      for (const node of Array.from(list.current?.children ?? [])) {
        const start = before.get((node as HTMLElement).dataset.criterionId ?? '')
        if (start === undefined) continue
        const distance = start - node.getBoundingClientRect().top
        if (distance) node.animate?.([{ transform: 'translateY(' + distance + 'px)' }, { transform: 'translateY(0)' }], {
          duration: 280, easing: getComputedStyle(node).getPropertyValue('--ease-out').trim() || 'ease-out',
        })
      }
    }
  }, [view])

  useLayoutEffect(() => {
    const before = previousMaximum.current
    previousMaximum.current = maximum
    const node = totals.current
    if (node && before !== undefined && maximum !== undefined && before !== maximum
      && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const easing = getComputedStyle(node).getPropertyValue('--ease-out').trim() || 'ease-out'
      for (const score of node.querySelectorAll('[data-score-total]')) {
        score.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.1)', offset: 0.38 }, { transform: 'scale(1)' }], {
          duration: 180, easing,
        })
      }
    }
  }, [maximum])

  useEffect(() => {
    const target = focusAfterEdit.current
    if (!target || change.isPending || editing || removingId) return
    focusAfterEdit.current = undefined
    const button = target === 'add' ? addTrigger.current
      : list.current?.querySelector<HTMLButtonElement>('[data-edit-id="' + target + '"]')
    button?.focus()
  }, [change.isPending, editing, removingId])

  if (query.isPending) return <LoadingPage layout="roster" label="Loading criteria" />
  if (!view) return <ReadingState title="Could not load criteria" error={query.error} retry={() => void query.refetch()} />

  const { criteria, editable, maximumPerJudge } = view
  const full = editable === 'full'
  const hasCriteria = criteria.length > 0
  const removing = full ? criteria.find(criterion => criterion.id === removingId) : undefined
  const editingNew = full && editing === 'new'
  const activeEditId = editable !== 'none' && typeof editing === 'object' ? editing.id : undefined
  const editorOpen = editingNew || criteria.some(criterion => criterion.id === activeEditId)
  const reordering = change.isPending && change.variables?.method === 'PUT'
  const controlsBusy = editorOpen || change.isPending
  const listError = query.isError ? query.error : !editorOpen && !removing ? change.error : null

  function openEditor(target: { id: string } | 'new') {
    change.reset()
    setEditing(target)
  }

  function cancelEditor() {
    focusAfterEdit.current = editing === 'new' ? 'add' : editing?.id
    setEditing(undefined)
    change.reset()
  }

  function move(index: number, offset: -1 | 1) {
    const criterionIds = criteria.map(criterion => criterion.id)
    const target = index + offset
    const fromId = criterionIds[index]
    const toId = criterionIds[target]
    if (!fromId || !toId || controlsBusy) return
    criterionIds[index] = toId
    criterionIds[target] = fromId
    change.mutate({ method: 'PUT', input: { criterionIds } })
  }

  const addAction = full && !editorOpen && <Button ref={addTrigger} type="button" className="pr-criteria-add"
    disabled={change.isPending} onClick={() => openEditor('new')}>
    <Plus size={16} aria-hidden="true" /> Add criterion
  </Button>

  return <>
    <PageHead title="Criteria" help={hasCriteria && headings[editable]} action={hasCriteria && addAction} />
    {hasCriteria && <div ref={totals} className="pr-criteria-totals" role="status" aria-atomic="true">
      <span><strong>{criteria.length}</strong> {criteria.length === 1 ? 'criterion' : 'criteria'}</span>
      <span>Each judge scores out of <strong data-score-total>{maximumPerJudge}</strong></span>
      <span>A team can reach <strong data-score-total>{maximumPerJudge * panelSize}</strong> with {panelSize} {panelSize === 1 ? 'judge' : 'judges'}</span>
      {editable === 'wording' && <Badge><Lock size={13} aria-hidden="true" /> Points locked</Badge>}
      {reordering && <span>Saving order…</span>}
    </div>}
    {listError && <p role="alert" className="pr-error">{listError.message}</p>}
    {!hasCriteria && !editingNew && <Panel className="pr-criteria-empty" padded={false} aria-labelledby={emptyTitleId}>
      <span className="pr-criteria-empty-icon"><ClipboardList size={22} aria-hidden="true" /></span>
      <h2 id={emptyTitleId}>No criteria yet</h2>
      {full && <p>Add the first criterion judges will score.</p>}
      {addAction}
    </Panel>}
    {(hasCriteria || editingNew) && <ol ref={list} className="pr-panel pr-criteria-list" role="list">
      {criteria.map((criterion, index) => {
        const number = index + 1
        const isEditing = activeEditId === criterion.id
        const { id, name, description, maxPoints } = criterion
        const editLabel = (full ? 'Edit ' : 'Edit wording of ') + name
        const first = index === 0
        const last = number === criteria.length
        const boundary = first && last ? 'Only criterion' : first ? 'First criterion' : last ? 'Last criterion' : undefined
        const reasonId = 'pr-criteria-order-' + id
        return <li key={id} data-criterion-id={id} className={'pr-criteria-row' + (isEditing ? ' pr-criteria-editing' : '')}>
          {isEditing ? <CriterionForm criterion={criterion} number={number} mode={editable} pending={change.isPending} error={change.error}
            onCancel={cancelEditor} onSave={change.mutate} /> : <>
            <CriterionNumber number={number} />
            <div className="pr-criteria-text"><strong>{name}</strong>{description && <p>{description}</p>}</div>
            <div className="pr-criteria-points"><strong>1–{maxPoints}</strong><span>points</span></div>
            {editable !== 'none' && !editorOpen && <div className="pr-criteria-actions">
              <div className="pr-criteria-action-buttons">
                {full && <>
                  <Button type="button" variant="quiet" aria-label={'Move ' + name + ' up'} title="Move up"
                    disabled={controlsBusy || first} aria-describedby={first ? reasonId : undefined}
                    onClick={() => move(index, -1)}>
                    <ChevronUp size={16} aria-hidden="true" />
                  </Button>
                  <Button type="button" variant="quiet" aria-label={'Move ' + name + ' down'} title="Move down"
                    disabled={controlsBusy || last} aria-describedby={last ? reasonId : undefined}
                    onClick={() => move(index, 1)}>
                    <ChevronDown size={16} aria-hidden="true" />
                  </Button>
                </>}
                <Button type="button" variant="quiet" aria-label={editLabel} title={full ? 'Edit' : undefined}
                  className={full ? undefined : 'pr-criteria-wording'} data-edit-id={id}
                  disabled={controlsBusy} onClick={() => openEditor({ id })}>
                  <Pencil size={16} aria-hidden="true" />
                  {!full && 'Edit wording'}
                </Button>
                {full && <Button type="button" variant="quiet" aria-label={'Remove ' + name}
                  title="Remove" disabled={controlsBusy} onClick={() => { change.reset(); setRemovingId(id) }}>
                  <Trash2 size={16} aria-hidden="true" />
                </Button>}
              </div>
              {full && boundary && <small id={reasonId}>{boundary}</small>}
            </div>}
          </>}
        </li>
      })}
      {editingNew && <li className="pr-criteria-row pr-criteria-editing">
        <CriterionForm number={criteria.length + 1} mode={editable} pending={change.isPending} error={change.error}
          onCancel={cancelEditor} onSave={change.mutate} />
      </li>}
    </ol>}
    {removing && <RemoveCriterion criterion={removing} pending={change.isPending} error={change.error}
      onClose={() => { setRemovingId(undefined); change.reset() }}
      onConfirm={() => change.mutate({ method: 'DELETE', id: removing.id })} />}
  </>
}
