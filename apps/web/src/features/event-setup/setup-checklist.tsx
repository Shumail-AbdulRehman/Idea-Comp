import { useId, useState, type ReactNode } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Check, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { setupSchema } from '@pitchrank/contracts/configuration'
import { criteriaViewSchema } from '@pitchrank/contracts/criteria'
import type { EventSummary } from '@pitchrank/contracts/events'
import { request } from '../../shared/http/client'
import { eventRefresh } from '../../shared/http/refresh'
import { Badge } from '../../shared/ui/badge'
import { Button } from '../../shared/ui/button'
import { Dialog } from '../../shared/ui/dialog'
import { PageHead } from '../../shared/ui/page-head'
import { Panel } from '../../shared/ui/panel'
import { eventPaths } from '../organizer-event/event-api'
import { MakeCurrentDialog } from '../presentation/organizer-frame'
import './setup-checklist.css'

type Step = { title: string; summary: string; done: boolean; reason?: string; reasonId?: string; action?: ReactNode }

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })
const pitch = (order: number) => String(order).padStart(2, '0')
const count = (value: number, singular: string, plural = singular + 's') => `${value} ${value === 1 ? singular : plural}`

function ChecklistStep({ step, index, next }: { step: Step; index: number; next: boolean }) {
  return <li className="pr-setup-step" data-next={next || undefined}>
    <span className="pr-setup-step-number" aria-hidden="true">
      {step.done ? <Check size={26} className="pr-setup-check" /> : pitch(index + 1)}
    </span>
    <div>
      <h2>{step.title} {step.done ? <Badge tone="ok">Done</Badge> : next && <Badge tone="warn">Next step</Badge>}</h2>
      <p>{step.summary}</p>
      {step.reason && <p className="pr-setup-reason" id={step.reasonId}><Lock size={14} aria-hidden="true" />{step.reason}</p>}
    </div>
    {step.action && <div className="pr-setup-step-action">{step.action}</div>}
  </li>
}

export function SetupChecklist({ event, events, userId, csrfToken, onStart }: {
  event: EventSummary
  events?: EventSummary[]
  userId: string
  csrfToken: string
  onStart: () => Promise<unknown>
}) {
  const [dialog, setDialog] = useState<'current' | 'start'>()
  const lockId = useId()
  const start = useMutation({ mutationFn: onStart, onSuccess: () => setDialog(undefined) })
  const current = events?.find(option => option.isCurrent)
  const paths = eventPaths(event.id)
  const { data: roster } = useQuery({
    queryKey: ['setup', userId, event.id],
    queryFn: ({ signal }) => request('/organizer/setup/' + encodeURIComponent(event.id), setupSchema, { signal }),
    enabled: event.teamCount > 0, retry: false, ...eventRefresh,
  })
  const { data: scorecard } = useQuery({
    queryKey: ['organizer-criteria', event.id],
    queryFn: ({ signal }) => request('/organizer/criteria/' + encodeURIComponent(event.id), criteriaViewSchema, { signal }),
    enabled: event.activeCriterionCount > 0, retry: false, ...eventRefresh,
  })
  const orders = roster?.teams.map(team => team.pitchOrder) ?? []
  const criteria = event.activeCriterionCount
  const scoreRange = scorecard?.criteria.every(criterion => criterion.maxPoints === event.highestCriterionPoints)
    ? `${criteria} × 1–${event.highestCriterionPoints}`
    : event.highestCriterionPoints ? `Up to ${event.highestCriterionPoints} per criterion` : count(criteria, 'criterion', 'criteria')
  const makeCurrentLocked = !event.isCurrent && (!events || current?.status === 'JUDGING')
  const missing = [
    !event.activeTeamCount && 'an active team',
    !event.judgeCount && 'a judge',
    !criteria && 'a criterion',
    !event.isCurrent && 'the current-event step',
  ].filter(Boolean)
  const review = (href: string, label: string) => <Button asChild size="large" variant="secondary"><Link to={href}>{label}</Link></Button>
  const steps: Step[] = [
    {
      title: 'Teams', done: event.activeTeamCount > 0,
      summary: `${count(event.teamCount, 'team')}, ${event.activeTeamCount} active.${orders.length ? ` Pitch order ${pitch(Math.min(...orders))}–${pitch(Math.max(...orders))}.` : ''}`,
      action: review(paths.teams, event.teamCount ? 'Review teams' : 'Add team'),
    },
    {
      title: 'Judges', done: event.judgeCount > 0,
      summary: event.judgeCount ? count(event.judgeCount, 'judge') + '.' : 'No judges yet. Add 1 to 20 judges, each with a private sign-in ID.',
      action: review(paths.judges, event.judgeCount ? 'Review judges' : 'Add judge'),
    },
    {
      title: 'Criteria', done: criteria > 0,
      summary: count(criteria, 'criterion', 'criteria') + (scorecard ? `, up to ${scorecard.maximumPerJudge} points per judge.` : '.'),
      action: review(paths.criteria, 'Review criteria'),
    },
    {
      title: 'Make it the current event', done: event.isCurrent,
      summary: 'Judges sign in to the current event only.',
      reason: makeCurrentLocked ? current?.status === 'JUDGING'
        ? `${current.name} is judging. This unlocks when ${current.name} closes.`
        : 'Check which event is current before switching.' : undefined,
      action: !event.isCurrent && <Button type="button" size="large" variant="secondary" disabled={makeCurrentLocked}
        onClick={() => setDialog('current')}>Make current</Button>,
    },
    {
      title: 'Start judging', done: false,
      summary: 'Opens scoring for every judge.',
      reason: missing.length ? 'Requires ' + new Intl.ListFormat('en').format(missing.map(String)) + '.' : undefined,
      reasonId: lockId,
      action: <Button type="button" size="large" disabled={missing.length > 0 || start.isPending}
        aria-describedby={missing.length ? lockId : undefined} onClick={() => { start.reset(); setDialog('start') }}>Start judging</Button>,
    },
  ]
  const done = steps.filter(step => step.done).length
  const next = steps.findIndex(step => !step.done)

  return <div className="pr-event-setup">
    <PageHead title={`Get ${event.name} ready`} help="Work down the list. Each step says what is missing. The last one opens judging." />
    <div className="pr-setup-layout">
      <Panel padded={false} aria-label="Setup steps">
        <ol>{steps.map((step, index) => <ChecklistStep step={step} index={index} next={index === next} key={step.title} />)}</ol>
      </Panel>
      <Panel padded={false} aria-label="Readiness">
        <div className="pr-setup-readiness">
          <h2>Readiness</h2>
          <p><strong>{done}</strong> / {steps.length}</p>
          <div className="pr-setup-pips" aria-hidden="true">
            {steps.map(step => <span key={step.title} data-done={step.done || undefined} />)}
          </div>
        </div>
        <dl className="pr-setup-facts">
          <div><dt>Event</dt><dd>{[event.name, event.edition].filter(Boolean).join(' · ')}</dd></div>
          <div><dt>Scorecard</dt><dd>{scoreRange}</dd></div>
          <div><dt>Ballots when judging</dt><dd>{event.activeTeamCount} × {event.judgeCount}</dd></div>
          {event.createdAt && <div><dt>Created</dt><dd>{date.format(new Date(event.createdAt))}</dd></div>}
        </dl>
      </Panel>
    </div>
    {dialog === 'current' && <MakeCurrentDialog target={event} currentEvent={current} csrfToken={csrfToken}
      onClose={() => setDialog(undefined)} />}
    {dialog === 'start' && <Dialog title="Start judging" pending={start.isPending} onClose={() => setDialog(undefined)}
      actions={<>
        <Button type="button" variant="secondary" size="large" disabled={start.isPending} onClick={() => setDialog(undefined)}>Cancel</Button>
        <Button type="button" size="large" disabled={missing.length > 0 || start.isPending}
          onClick={() => start.mutate()}>{start.isPending ? 'Starting…' : 'Start judging'}</Button>
      </>}>
      <p>Opens scoring for every judge. Criteria scores and order lock when judging starts.</p>
      {start.error && <p className="pr-error" role="alert">{start.error.message}</p>}
    </Dialog>}
  </div>
}
