import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { BallotData, BallotWrite } from '@pitchrank/contracts/ballot'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Panel } from '../../shared/ui/panel'
import { ApiError } from '../../shared/http/client'

const ratings = ['Poor', 'Below average', 'Average', 'Good', 'Excellent']

export function EvaluationForm({ data, submit }: {
  data: BallotData
  submit: (payload: BallotWrite) => Promise<BallotData>
}) {
  const [selection, setSelection] = useState<Record<string, number>>({})
  const [remarks, setRemarks] = useState('')
  const [confirmation, setConfirmation] = useState<BallotData>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const success = useRef<HTMLParagraphElement>(null)
  const rubric = data.criteria
  const saved = confirmation?.ballot ?? data.ballot
  const submitted = saved.status === 'SUBMITTED'
  const locked = submitted || data.eventStatus !== 'JUDGING'
  const scores = submitted ? saved.scores : rubric.flatMap(criterion => {
    const points = selection[criterion.id]
    return points === undefined ? [] : [{ criterionId: criterion.id, points }]
  })
  const marks = submitted ? Object.fromEntries(scores.map(score => [score.criterionId, score.points])) : selection
  const complete = scores.length === rubric.length && rubric.length > 0
  const total = scores.reduce((sum, score) => sum + score.points, 0)
  const maximum = rubric.length * 5
  const nextTeam = (confirmation ?? data).nextTeamId

  async function confirmSubmission() {
    if (!complete || locked || busy) return
    setBusy(true)
    setError('')
    try {
      const response = await submit({ scores, remarks: remarks.trim() })
      setConfirmation(response)
      requestAnimationFrame(() => success.current?.focus())
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : 'Could not send your evaluation. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    <nav aria-label="Evaluation navigation" className="pr-evaluation-nav">
      <Link className="pr-text-link" to="/judge/teams"><ArrowLeft size={16} aria-hidden="true" /> All teams</Link>
      <Link className="pr-text-link" to={'/judge/teams/' + encodeURIComponent(data.team.id)}>Team profile</Link>
    </nav>
    <header className="pr-evaluation-heading">
      <div><Badge tone="stage">Pitch {String(data.team.pitchOrder).padStart(2, '0')}</Badge>
        <h1 className="pr-title">{data.team.name}</h1><p>{data.team.project}</p></div>
      {submitted && <Badge tone="good">Submitted</Badge>}
    </header>
    <div className="pr-evaluation-mobile" aria-hidden="true"><span>{scores.length} / {rubric.length} scored</span><strong>{total} / {maximum} points</strong></div>
    <div className="pr-evaluation-layout">
      <Panel aria-labelledby="rubric-title">
        <header className="pr-panel-heading"><h2 id="rubric-title">RIXON 26 scorecard</h2><small>Choose one score per criterion</small></header>
        <div className="pr-evaluation-scale">{ratings.map((label, index) => <span key={label}><strong>{index + 1}</strong> {label}</span>)}</div>
        {rubric.map((criterion, index) => <div className="pr-criterion" key={criterion.id}>
          <div><h3 id={'criterion-' + criterion.id}><span>{index + 1}.</span> {criterion.name}</h3>{criterion.description && <p id={'guidance-' + criterion.id}>{criterion.description}</p>}</div>
          <div className="pr-score-buttons" role="radiogroup" aria-labelledby={'criterion-' + criterion.id} aria-describedby={criterion.description ? 'guidance-' + criterion.id : undefined}>
            {ratings.map((label, mark) => <label key={label}>
              <input type="radio" aria-label={String(mark + 1) + ' ' + label} name={criterion.id} value={mark + 1}
                checked={marks[criterion.id] === mark + 1} disabled={locked || busy}
                onChange={() => setSelection(value => ({ ...value, [criterion.id]: mark + 1 }))} />
              <span aria-hidden="true">{mark + 1}</span>
            </label>)}
          </div>
        </div>)}
        <label className="pr-field pr-evaluation-remarks">Private remarks <small>Optional. Only you can see these remarks.</small>
          <textarea value={submitted ? saved.remarks : remarks} disabled={locked || busy} maxLength={3000} rows={3}
            onChange={event => setRemarks(event.target.value)} />
        </label>
      </Panel>
      <Panel className="pr-evaluation-summary" aria-labelledby="summary-title">
        <h2 id="summary-title">Your evaluation</h2>
        <div className="pr-score-total"><strong>{total}</strong><span> / {maximum} points</span></div>
        {rubric.length > 0 && <progress aria-label="Criteria scored" value={scores.length} max={rubric.length} />}
        <p className="pr-summary-muted">{scores.length} of {rubric.length} criteria scored</p>
        {submitted ? <>
          <p ref={success} tabIndex={-1} role="status" className="pr-summary-muted">Evaluation submitted for {data.team.name}.</p>
          <Button asChild variant="quiet"><Link to={nextTeam && data.eventStatus === 'JUDGING' ? '/judge/evaluate/' + encodeURIComponent(nextTeam) : '/judge/teams'}>
            {nextTeam && data.eventStatus === 'JUDGING' ? 'Evaluate next team' : 'Back to teams'} <ArrowRight size={16} aria-hidden="true" />
          </Link></Button>
        </> : <>
          {error && <p className="pr-error" role="alert">{error}</p>}
          <Button disabled={!complete || locked || busy} onClick={() => dialog.current?.showModal()}>
            {busy ? 'Submitting evaluation…' : 'Submit evaluation'}
          </Button>
          <p className="pr-summary-muted">{locked ? 'Judging is closed.' : complete ? 'Submitting makes your scores final.' : 'Score every criterion to submit.'}</p>
        </>}
      </Panel>
    </div>
    <dialog ref={dialog} className="pr-dialog" aria-labelledby="submit-title">
      <form method="dialog" onSubmit={event => {
        event.preventDefault()
        dialog.current?.close()
        void confirmSubmission()
      }}>
        <h2 id="submit-title">Submit your evaluation?</h2>
        <p>{data.team.name} will receive <strong>{total} of {maximum} points</strong> from you.</p>
        <p>Your evaluation is final once submitted.</p>
        <div className="pr-dialog-actions">
          <Button type="button" variant="quiet" autoFocus onClick={() => dialog.current?.close()}>Keep editing</Button>
          <Button type="submit">Submit evaluation</Button>
        </div>
      </form>
    </dialog>
  </>
}
