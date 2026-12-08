import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, Lock } from 'lucide-react'
import type { z } from 'zod'
import type { ballotSchema, BallotData, BallotWrite } from '@pitchrank/contracts/ballot'
import type { JudgeTeams } from '@pitchrank/contracts/teams'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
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

type EvaluationBallot = BallotData | z.output<typeof ballotSchema>

type EvaluationFormProps = {
  data: EvaluationBallot
  judgeId: string
  onStage?: boolean
  nextOwedTeam?: OwedTeam
  submit: (payload: BallotWrite) => Promise<EvaluationBallot>
  onSubmitted?: () => void
}

export function EvaluationForm({ data, judgeId, onStage, nextOwedTeam, submit, onSubmitted }: EvaluationFormProps) {
  const rubric = data.criteria.map(criterion => ({ ...criterion, maxPoints: criterion.maxPoints ?? ratings.length }))
  const scope = { competitionId: data.competitionId, judgeId, teamId: data.team.id }
  const [selection, setSelection] = useState<Record<string, number>>(() => {
    if (data.ballot.status === 'SUBMITTED') return {}

    const maxima = new Map(rubric.map(({ id, maxPoints }) => [id, maxPoints]))
    return readUnsentScores(scope, [...maxima.keys()], maxima)?.picks ?? {}
  })
  const [activeId, setActiveId] = useState(() => rubric.find(({ id }) => selection[id] === undefined)?.id ?? rubric[0]?.id)
  const [remarks, setRemarks] = useState('')
  const [confirmation, setConfirmation] = useState<EvaluationBallot>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [reviewing, setReviewing] = useState(false)
  const submissionPending = useRef(false)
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
  const maximum = rubric.reduce((sum, { maxPoints }) => sum + maxPoints, 0)
  const allFivePointScales = rubric.every(({ maxPoints }) => maxPoints === ratings.length)
  const activeCriterion = rubric.find(({ id }) => id === activeId)
  const next = closed ? undefined : nextOwedTeam
  const isLive = onStage && !closed
  const submitLabel = closed ? 'Submit ballot' : complete ? 'Review and submit' : `Submit ballot · ${remaining} left`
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
    if (locked || busy || reviewing || !activeCriterion || event.defaultPrevented ||
      event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.repeat ||
      !/^[0-9]$/.test(event.key)) return
    if (event.target instanceof Element && event.target.closest(typingTarget)) return

    const points = event.key === '0' ? 10 : Number(event.key)
    if (points > activeCriterion.maxPoints) return

    event.preventDefault()
    pick(activeCriterion.id, points, true)
  })

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      scoreByKey(event)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  async function confirmSubmission() {
    if (!complete || locked || submissionPending.current) return
    submissionPending.current = true

    setBusy(true)
    setError('')
    try {
      const response = await submit({ scores, remarks: remarks.trim() })
      clearUnsentScores(scope)
      setConfirmation(response)
      setReviewing(false)
      setToast('Ballot submitted')
      requestAnimationFrame(() => receipt.current?.focus())
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Could not send your ballot. Check your connection and try again.')
    } finally {
      submissionPending.current = false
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
        <p className="pr-evaluation-total" aria-hidden="true">
          <strong key={total} data-changed={!locked && scores.length > 0 || undefined}>{total}</strong>
          <span>/ {maximum}</span>
        </p>
        <p className="sr-only">Total {total} <span>of {maximum}</span></p>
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
        {error && !submitted && !reviewing && <p className="pr-error" role="alert">{error}</p>}
        <div className="pr-evaluation-action">
          <div className="pr-evaluation-dock-summary">
            <span className="pr-evaluation-dock-total" aria-hidden="true"><strong>{total}</strong> / {maximum}</span>
            <small className="pr-evaluation-dock-count">{scores.length} of {rubric.length} scored</small>
          </div>
          {submitted ? <Button asChild size="large">
            <Link to={next ? '/judge/evaluate/' + encodeURIComponent(next.id) : '/judge'}>
              {next ? `Next: score ${next.name}, pitch ${pitchNumber(next.pitchOrder)}` : 'Back to desk'}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Button> : <Button
            type="button"
            size="large"
            aria-busy={busy || undefined}
            aria-describedby="evaluation-reason"
            disabled={!complete || locked || busy}
            onClick={() => { setError(''); setReviewing(true) }}
          >
            {busy ? 'Submitting…' : submitLabel}
          </Button>}
        </div>
        {!submitted && <>
          <p className="pr-evaluation-reason" id="evaluation-reason">{reason}</p>
          {!closed && <p className="pr-evaluation-storage"><Lock size={14} aria-hidden="true" /> Saved on this device until you submit. Submitted ballots are final.</p>}
        </>}
      </aside>
      <Panel className="pr-evaluation-rubric" padded={false} aria-labelledby="rubric-title">
        <header className="pr-evaluation-rubric-heading">
          <h2 id="rubric-title">{data.eventName} scorecard</h2>
          {allFivePointScales ? <ol className="pr-evaluation-scale" aria-label="Rating scale">
            {ratings.map((label, index) => <li key={label}><strong>{index + 1}</strong> {label}</li>)}
          </ol> : <p className="pr-evaluation-scale">Score each criterion from 1 to its highest score.</p>}
          {!locked && activeCriterion && <p className="pr-evaluation-keys">
            Keys <kbd>1</kbd>–<kbd>{Math.min(activeCriterion.maxPoints, 9)}</kbd>
            {activeCriterion.maxPoints === 10 && <> (or <kbd>0</kbd> for 10)</>} score the highlighted criterion and move on.
          </p>}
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
          <div className="pr-criterion-row" data-wide-scale={criterion.maxPoints > ratings.length || undefined}>
            <div className="pr-criterion-text">
              <span className="pr-criterion-number" aria-hidden="true">{index + 1}</span>
              <div>
                <p className="pr-criterion-name" aria-hidden="true">{criterion.name}</p>
                {criterion.description && <p className="pr-criterion-description" id={'guidance-' + criterion.id}>{criterion.description}</p>}
                {submitted && <p className="pr-criterion-receipt-score">{marks[criterion.id]} / {criterion.maxPoints}</p>}
              </div>
            </div>
            <div className="pr-score-buttons" role="radiogroup" aria-labelledby={'legend-' + criterion.id} aria-describedby={criterion.description ? 'guidance-' + criterion.id : undefined}
              style={{
                '--score-columns': criterion.maxPoints,
                '--phone-score-columns': criterion.maxPoints > 6 ? Math.ceil(criterion.maxPoints / 2) : criterion.maxPoints,
              } as CSSProperties}
            >
              {Array.from({ length: criterion.maxPoints }, (_, index) => {
                const points = index + 1
                const label = criterion.maxPoints === ratings.length ? `${points} ${ratings[index]}` : String(points)
                return <label key={points}>
                  <input type="radio" aria-label={label} name={criterion.id} value={points}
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
    {reviewing && !submitted && <Dialog title={`Submit ${data.team.name}?`} pending={busy} onClose={() => setReviewing(false)}
      actions={<>
        <Button size="large" type="button" variant="secondary" disabled={busy} onClick={() => setReviewing(false)}>Keep editing</Button>
        <Button size="large" type="button" disabled={locked || busy || !complete} onClick={() => void confirmSubmission()}>
          {busy ? 'Submitting…' : 'Submit ballot'}
        </Button>
      </>}>
      <p>Total <strong>{total} / {maximum}</strong>. Submitting makes your scores final.</p>
      <ol className="pr-evaluation-review" aria-label="Scores to submit">
        {rubric.map(({ id, name, maxPoints }) => <li key={id}><div><span>{name}</span><strong>{marks[id]} / {maxPoints}</strong></div></li>)}
      </ol>
      {error && <p className="pr-error" role="alert">{error}</p>}
    </Dialog>}
    <Toast message={toast} onDismiss={() => {
      setToast(null)
      onSubmitted?.()
    }} />
  </>
}
