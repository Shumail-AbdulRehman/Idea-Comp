import { describe, expect, it } from 'vitest'
import { createEventInput, eventSummarySchema, eventsListSchema, type EventSummary } from '@pitchrank/contracts/events'

const current: EventSummary = {
  id: '340fff01-60aa-4e99-8939-f39555a5d310',
  name: 'RIXON 26',
  edition: null,
  tracks: ['Software', 'Hardware'],
  status: 'JUDGING',
  isCurrent: true,
  createdAt: '2026-11-01T00:00:00.000Z',
  startedAt: '2026-11-12T09:00:00.000Z',
  completedAt: null,
  teamCount: 20,
  activeTeamCount: 19,
  judgeCount: 3,
  activeCriterionCount: 10,
  submittedBallots: 33,
  requiredBallots: 57,
  winnerTeamName: null,
}

const latest: EventSummary = {
  ...current,
  id: '3a115953-1a93-4ac1-8235-dd3996c141d6',
  name: 'Demo Day',
  edition: 'University track',
  tracks: [],
  status: 'SETUP',
  isCurrent: false,
  createdAt: '2026-12-01T00:00:00.000Z',
  startedAt: null,
  teamCount: 0,
  activeTeamCount: 0,
  judgeCount: 0,
  activeCriterionCount: 0,
  submittedBallots: 0,
  requiredBallots: 0,
}

const past: EventSummary = {
  ...current,
  id: '78824965-284d-4338-bcf6-5308f8735204',
  name: 'Regional Showcase',
  status: 'COMPLETED',
  isCurrent: false,
  completedAt: '2026-11-12T19:00:00.000Z',
  submittedBallots: current.requiredBallots,
  winnerTeamName: 'Kiln',
}

describe('event creation contract', () => {
  const input = { name: 'Demo Day', criteriaSource: { type: 'none' } }

  it('trims the name and optional edition and accepts either criteria source', () => {
    expect(createEventInput.parse(input)).toEqual(input)
    const criteriaSource = { type: 'copy', eventId: current.id }
    expect(createEventInput.parse({ name: ' Demo Day ', edition: ' Track A ', criteriaSource })).toEqual({
      name: 'Demo Day', edition: 'Track A', criteriaSource,
    })
  })

  it('rejects blank names and text over 120 characters', () => {
    expect(createEventInput.safeParse({ ...input, name: '   ' }).success).toBe(false)
    expect(createEventInput.safeParse({ ...input, name: 'a'.repeat(121) }).success).toBe(false)
    expect(createEventInput.safeParse({ ...input, edition: 'a'.repeat(121) }).success).toBe(false)
  })

  it('trims track names and preserves their order', () => {
    expect(createEventInput.parse({ ...input, tracks: [' Software ', 'Hardware'] }).tracks)
      .toEqual(['Software', 'Hardware'])
    expect(createEventInput.parse({ ...input, tracks: [] }).tracks).toEqual([])
  })

  it.each([
    ['Software', ' software '], ['   '], ['a'.repeat(161)], Array.from({ length: 31 }, (_, index) => 'Track ' + index),
  ].map(tracks => ({ tracks })))('rejects invalid track lists %#', ({ tracks }) => {
    expect(createEventInput.safeParse({ ...input, tracks }).success).toBe(false)
  })

  it('rejects unknown keys and requires a valid event id for copying', () => {
    expect(createEventInput.safeParse({ ...input, status: 'JUDGING' }).success).toBe(false)
    expect(createEventInput.safeParse({ ...input, criteriaSource: { type: 'none', eventId: current.id } }).success).toBe(false)
    expect(createEventInput.safeParse({ ...input, criteriaSource: { type: 'copy' } }).success).toBe(false)
    expect(createEventInput.safeParse({ ...input, criteriaSource: { type: 'copy', eventId: 'not-an-id' } }).success).toBe(false)
  })
})

describe('event summary and list contracts', () => {
  it('accepts an ordered list and an empty list', () => {
    expect(eventsListSchema.parse([current, latest, past])).toEqual([current, latest, past])
    expect(eventsListSchema.parse([])).toEqual([])
  })

  it('rejects a current event outside the first position or other events out of order', () => {
    expect(eventsListSchema.safeParse([latest, current, past]).success).toBe(false)
    expect(eventsListSchema.safeParse([current, past, latest]).success).toBe(false)
    expect(eventsListSchema.safeParse([current, { ...latest, isCurrent: true }]).success).toBe(false)
  })

  it('permits a winner only when a competition is completed', () => {
    expect(eventSummarySchema.parse(past).winnerTeamName).toBe('Kiln')
    expect(eventSummarySchema.safeParse({ ...latest, winnerTeamName: 'Kiln' }).success).toBe(false)
    expect(eventSummarySchema.safeParse({ ...current, winnerTeamName: 'Kiln' }).success).toBe(false)
  })

  it('requires valid non-null timestamps and nonnegative integer counts', () => {
    expect(eventSummarySchema.safeParse({ ...current, createdAt: null }).success).toBe(true)
    expect(eventSummarySchema.safeParse({ ...current, createdAt: '01/11/2026' }).success).toBe(false)
    expect(eventSummarySchema.safeParse({ ...current, activeTeamCount: -1 }).success).toBe(false)
    expect(eventSummarySchema.safeParse({ ...current, submittedBallots: 3.5 }).success).toBe(false)
  })

  it('accepts a valid highest criterion score, a null value, and older summaries without the field', () => {
    const events = [{ ...current, highestCriterionPoints: 10 }, { ...latest, highestCriterionPoints: null }, past]
    expect(eventsListSchema.parse(events)).toEqual(events)
    expect(eventSummarySchema.safeParse({ ...current, highestCriterionPoints: 1 }).success).toBe(false)
    expect(eventSummarySchema.safeParse({ ...current, highestCriterionPoints: 11 }).success).toBe(false)
  })
})
