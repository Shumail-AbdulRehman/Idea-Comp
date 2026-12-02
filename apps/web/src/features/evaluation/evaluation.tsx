import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, Lock } from 'lucide-react'
import type { BallotData, BallotWrite } from '@pitchrank/contracts/ballot'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { Toast } from '../../shared/ui/toast'
import { ApiError } from '../../shared/http/client'
import { clearUnsentScores, readUnsentScores, saveUnsentScores } from './unsent-scores'

const ratings = ['Poor', 'Below average', 'Average', 'Good', 'Excellent']
const localTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
const typingTarget = 'textarea, select, input:not([type="radio"]), [contenteditable]:not([contenteditable="false"]), dialog'

const criterionId = (id: string) => 'criterion-' + id
const pitchNumber = (pitch: number) => String(pitch).padStart(2, '0')

export type OwedTeam = Pick<JudgeTeams['teamSummaries'][number], 'id' | 'name' | 'pitchOrder'>

type EvaluationFormProps = {
  data: BallotData
  judgeId: string
  onStage?: boolean
  nextOwedTeam?: OwedTeam
  submit: (payload: BallotWrite) => Promise<BallotData>
}

export function EvaluationForm({ data, judgeId, onStage, nextOwedTeam, submit }: EvaluationFormProps) {
  const rubric = data.criteria
  const scope = { competitionId: data.competitionId, judgeId, teamId: data.team.id }
  const [selection, setSelection] = useState<Record<string, number>>(() =>
    data.ballot.status === 'SUBMITTED' ? {} : readUnsentScores(scope, rubric.map(({ id }) => id))?.picks ?? {},
  )
  const [activeId, setActiveId] = useState(() => rubric.find(({ id }) => selection[id] === undefined)?.id ?? rubric[0]?.id)
  const [remarks, setRemarks] = useState('')
  const [confirmation, setConfirmation] = useState<BallotData>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const keepScoring = useRef<HTMLButtonElement>(null)
  const receipt = useRef<HTMLParagraphElement>(null)
  const fields = useRef(new Map<string, HTMLFieldSetElement>())
  const saved = confirmation?.ballot ?? data.ballot
  const submitted = saved.status === 'SUBMITTED'
  const closed = data.eventStatus !== 'JUDGING'
  const locked = submitted || closed
  const scores = submitted ? saved.scores : rubric.flatMap(({ id }) =>
    selection[id] === undefined ? [] : [{ criterionId: id, points: selection[id] }],
  )
  const marks = submitted ? Object.fromEntries(scores.map(({ criterionId, points }) => [criterionId, points])) : selection
  const remaining = rubric.length - scores.length
  const complete = remaining === 0 && rubric.length > 0
  const total = scores.reduce((sum, score) => sum + score.points, 0)
  const maximum = rubric.length * ratings.length
  const next = closed ? undefined : nextOwedTeam
  const isLive = onStage && !locked
  const reason = closed ? 'Judging is closed.' : complete
    ? 'Submitting makes your scores final.'
    : remaining === 1 ? '1 criterion left to score.' : `${remaining} criteria left to score.`

  function jumpTo(id: string) {
    const field = fields.current.get(id)
    if (!field) return

    setActiveId(id)
    field.focus({ preventScroll: true })
    field.scrollIntoView?.({
      block: 'nearest',
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  function pick(id: string, points: number, fromKeyboard = false) {
    if (locked || busy) return

    const updated = { ...selection, [id]: points }
    setSelection(updated)
    saveUnsentScores(scope, updated)

    const index = rubric.findIndex(criterion => criterion.id === id)
    const nextUnscored = [...rubric.slice(index + 1), ...rubric.slice(0, index)]
      .find(criterion => updated[criterion.id] === undefined)
    if (fromKeyboard && nextUnscored) jumpTo(nextUnscored.id)
    else setActiveId(nextUnscored?.id ?? id)
  }

  const scoreByKey = useEffectEvent((event: KeyboardEvent) => {
    if (locked || busy || dialog.current?.open || !activeId || event.defaultPrevented ||
      event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.repeat ||
      !/^[1-5]$/.test(event.key)) return
    if (event.target instanceof Element && event.target.closest(typingTarget)) return

    event.preventDefault()
    pick(activeId, Number(event.key), true)
  })

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      scoreByKey(event)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function showConfirmation() {
    dialog.current?.showModal()
    keepScoring.current?.focus()
  }

  async function confirmSubmission() {
    if (!complete || locked || busy) return

    setBusy(true)
    setError('')
    try {
      const response = await submit({ scores, remarks: remarks.trim() })
      clearUnsentScores(scope)
      setConfirmation(response)
      setToast('Ballot submitted')
      requestAnimationFrame(() => receipt.current?.focus())
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Could not send your ballot. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    <div className="pr-evaluation-layout">
      <aside className="pr-evaluation-summary" aria-label="Ballot summary">
        <Link className="pr-evaluation-back" to="/judge"><ChevronLeft size={16} aria-hidden="true" /> Desk</Link>
        <p className="pr-evaluation-pitch" data-live={isLive || undefined}>
          {isLive && <span aria-hidden="true" />} {isLive ? 'On stage · ' : ''}Pitch {pitchNumber(data.team.pitchOrder)}
        </p>
        <h1>{data.team.name}</h1>
        <p className="pr-evaluation-project">{data.team.project}</p>
        <p className="pr-evaluation-total">
          <strong key={total} data-changed={!locked && scores.length > 0 || undefined}>{total}</strong>
          <span>/ {maximum}</span>
        </p>
        <p className="pr-evaluation-progress">{scores.length} of {rubric.length} criteria scored</p>
        <nav className="pr-evaluation-map" aria-label="Jump to a criterion">
          {rubric.map(({ id, name }, index) => <button
            key={id}
            type="button"
            aria-label={`Criterion ${index + 1}, ${name}, ${marks[id] === undefined ? 'not scored' : `scored ${marks[id]}`}`}
            aria-controls={criterionId(id)}
            aria-current={!locked && activeId === id ? 'step' : undefined}
            data-scored={marks[id] !== undefined || undefined}
            onClick={() => jumpTo(id)}
          >{marks[id] ?? index + 1}</button>)}
        </nav>
        {submitted && <p ref={receipt} tabIndex={-1} className="pr-evaluation-receipt">
          <Lock size={16} aria-hidden="true" />
          {saved.submittedAt ? `Submitted at ${localTime.format(new Date(saved.submittedAt))}. This ballot is final.` : 'Submitted. This ballot is final.'}
        </p>}
        {error && !submitted && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-evaluation-action">
          <span className="pr-evaluation-dock-total" aria-hidden="true"><strong>{total}</strong> / {maximum}</span>
          <span className="pr-evaluation-dock-count" aria-hidden="true">{scores.length}/{rubric.length}</span>
          {submitted ? <Button asChild size="large">
            <Link to={next ? '/judge/evaluate/' + encodeURIComponent(next.id) : '/judge'}>
              {next ? `Next: score ${next.name}, pitch ${pitchNumber(next.pitchOrder)}` : 'Back to desk'}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button> : <Button
            type="button"
            size="large"
            aria-label="Submit ballot"
            aria-busy={busy || undefined}
            aria-describedby="evaluation-reason"
            disabled={!complete || locked || busy}
            onClick={showConfirmation}
          >
            <span className="pr-evaluation-submit-full">{busy ? 'Submitting ballot…' : 'Submit ballot'}</span>
            <span className="pr-evaluation-submit-short">{busy ? 'Submitting…' : 'Submit'}</span>
          </Button>}
        </div>
        {!submitted && <>
          <p className="pr-evaluation-reason" id="evaluation-reason">{reason}</p>
          {!closed && <p className="pr-evaluation-storage"><Lock size={14} aria-hidden="true" /> Held on this device until you submit.</p>}
        </>}
      </aside>
      <Panel className="pr-evaluation-rubric" padded={false} aria-labelledby="rubric-title">
        <header className="pr-evaluation-rubric-heading">
          <h2 id="rubric-title">{data.eventName} scorecard</h2>
          <ol className="pr-evaluation-scale" aria-label="Rating scale">
            {ratings.map((label, index) => <li key={label}><strong>{index + 1}</strong> {label}</li>)}
          </ol>
          {!locked && <p className="pr-evaluation-keys">Keys <kbd>1</kbd>–<kbd>5</kbd> score the highlighted criterion and move on.</p>}
        </header>
        {rubric.map((criterion, index) => <fieldset
          className="pr-criterion"
          data-active={!locked && activeId === criterion.id || undefined}
          id={criterionId(criterion.id)}
          key={criterion.id}
          tabIndex={-1}
          onFocus={() => setActiveId(criterion.id)}
          ref={node => {
            if (node) fields.current.set(criterion.id, node)
            else fields.current.delete(criterion.id)
          }}
        >
          <legend id={'legend-' + criterion.id} className="sr-only">{criterion.name}</legend>
          <div className="pr-criterion-row">
            <div className="pr-criterion-text">
              <span className="pr-criterion-number" aria-hidden="true">{index + 1}</span>
              <div>
                <p className="pr-criterion-name" aria-hidden="true">{criterion.name}</p>
                {criterion.description && <p className="pr-criterion-description" id={'guidance-' + criterion.id}>{criterion.description}</p>}
              </div>
            </div>
            <div className="pr-score-buttons" role="radiogroup" aria-labelledby={'legend-' + criterion.id} aria-describedby={criterion.description ? 'guidance-' + criterion.id : undefined}>
              {ratings.map((label, index) => {
                const points = index + 1
                return <label key={label}>
                  <input type="radio" aria-label={points + ' ' + label} name={criterion.id} value={points}
                    checked={marks[criterion.id] === points} disabled={locked || busy}
                    onChange={() => pick(criterion.id, points)} />
                  <span aria-hidden="true">{points}</span>
                </label>
              })}
            </div>
          </div>
        </fieldset>)}
        <label className="pr-evaluation-remarks">Private remarks <small>Optional. Only you see these.</small>
          <textarea value={submitted ? saved.remarks : remarks} disabled={locked || busy} maxLength={3000} rows={3}
            onChange={event => setRemarks(event.target.value)} />
        </label>
      </Panel>
    </div>
    <dialog ref={dialog} className="pr-evaluation-dialog" aria-labelledby="evaluation-confirm-title">
      <form method="dialog" onSubmit={event => {
        event.preventDefault()
        dialog.current?.close()
        void confirmSubmission()
      }}>
        <h2 id="evaluation-confirm-title">Submit ballot for {data.team.name}?</h2>
        <p>Total <strong>{total} / {maximum}</strong>. Submitting makes your scores final.</p>
        <ol className="pr-evaluation-review" aria-label="Scores to submit">
          {rubric.map(({ id, name }) => <li key={id}><div><span>{name}</span><strong>{marks[id]}</strong></div></li>)}
        </ol>
        <div className="pr-evaluation-dialog-actions">
          <Button type="button" ref={keepScoring} variant="quiet" onClick={() => dialog.current?.close()}>Keep scoring</Button>
          <Button type="submit" disabled={locked || busy || !complete}>Submit ballot</Button>
        </div>
      </form>
    </dialog>
    <Toast message={toast} onDismiss={() => setToast(null)} />
  </>
}
