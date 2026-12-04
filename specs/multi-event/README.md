# Many events

Specs 59–80 turn PitchRank from one event per server into many events with one current, per-event criteria with their own highest scores, and team changes while judging. They implement the approved design [`design/r3/v3`](../../design/r3/README.md) (approved 2026-12-04). Read the [agent guide](AGENT-GUIDE.md), [architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md), [inventory](INVENTORY.md) and [tracker](PROGRESS.md).

**Planning only.** Nothing here is implemented yet.

| # | Spec | Wave |
| --- | --- | --- |
| 59 | [Many-events decisions](59-multi-event-decisions.md) | 0 |
| 60 | [Current event and highest score in the data model](60-event-data-model.md) | 1 |
| 61 | [Event and criteria contracts](61-event-criteria-contracts.md) | 1 |
| 62 | [Per-criterion scoring in the contracts](62-scoring-maxima-contracts.md) | 1 |
| 70 | [Organizer bar: Criteria tab, event switcher, read-only banner, danger button](70-shell-and-primitives.md) | 1 |
| 63 | [Current event resolution and the judge guard](63-current-event-resolution.md) | 2 |
| 71 | [Organizer event context](71-organizer-event-context.md) | 2 |
| 77 | [Scorecard with each criterion's own scale](77-scorecard-scale.md) | 2 |
| 64 | [Judge reads, ballots and standings on the current event](64-judge-side-scoring.md) | 3 |
| 65 | [Events API](65-events-api.md) | 3 |
| 66 | [Criteria API](66-criteria-api.md) | 3 |
| 67 | [Teams and judges API per event, with live team changes](67-roster-api-per-event.md) | 3 |
| 68 | [Results API per event](68-results-api-per-event.md) | 3 |
| 72 | [Events screen](72-events-screen.md) | 3 |
| 73 | [Criteria screen](73-criteria-screen.md) | 3 |
| 74 | [Control room on the event's own page](74-control-room-current-event.md) | 3 |
| 78 | [Judge screen for an event that is not current](78-judge-event-closed.md) | 3 |
| 69 | [Retire COMPETITION_SLUG: bootstrap, importer and config](69-retire-event-slug.md) | 4 |
| 75 | [Teams and Judges screens per event, live team changes](75-organizer-rosters-per-event.md) | 4 |
| 76 | [Results per event and the past-event view](76-results-and-past-events.md) | 4 |
| 79 | [Many-events browser suite](79-e2e-suite.md) | 5 |
| 80 | [Verification pass](80-verification-pass.md) | 6 |

## Execution order

- W0: 59
- W1: 60, 61, 62, 70
- W2: 63, 71, 77
- W3: 64, 65, 66, 67, 68, 72, 73, 74, 78
- W4: 69, 75, 76
- W5: 79
- W6: 80

Critical path: 59 → 60 → 63 → 67 → 75 → 79 → 80 (7 waves). The widest wave, W3, runs nine specs at once.

## Decisions

The eleven product rules are in [spec 59](59-multi-event-decisions.md). In short: one current event; judges are fresh per event and only see the current one; criteria are free in Setup, wording-only while judging, locked when completed; each criterion scores 1 to 2–10; teams can be added, edited, deactivated and deleted while judging, but a team with submitted scores can only be deactivated; past events are read-only; `COMPETITION_SLUG` goes away.

## Open questions

Decided conservatively in spec 59 because the user was not asked; each can become a later spec:

- **Panel size** stays three judges per event. A different number per event needs changes to seats, the start/close rules and the dashboard contract.
- **Rename or delete an event** is not offered.
- **Re-opening a past event as current** is not offered (only Setup events can become current).
- **Copying teams** from an earlier event is not offered.

## Known gaps

- **Live deployment is not a spec.** The live RIXON 26 must not change. When this set is merged, the operator deploys by hand: take a `pg_dump` backup on the server, `git pull`, run `prisma migrate deploy`, remove `COMPETITION_SLUG` from `/opt/pitchrank/backend.env`, restart `pitchrank-api`, then confirm RIXON 26 is current and its Results page is unchanged. Spec 80 rehearses the migration on a throwaway copy first.
- Inactive criteria in old data are kept but not shown on the Criteria screen.
- Validator warnings, accepted:
  - "Status is Done but no GitHub issue" on spec 59: a decision spec, recorded in this repo without an issue tracker.
  - "Creates X but no other spec mentions it" (20 files): each is a screen file, stylesheet, the schema, `.env.example`, an e2e fixture or the tracker. Screens are reached through route auto-discovery (`apps/web/src/app/router.tsx`), the schema through the generated client, and every one of them is exercised by a row in spec 79's flow table or re-checked by spec 80.
- Specs 59–80 were planned without a GitHub issue per spec; the implementing session opens them (see AGENT-GUIDE rule 11).

## Source material

- [Approved design](../../design/r3/v3/index.html) and [design notes](../../design/r3/README.md)
- [Brief](../../docs/planning/multi-event/brief.md), [intake](../../docs/planning/multi-event/intake.md), [repo survey](../../docs/planning/multi-event/repo-survey.md)
- [Dependency graph](../../docs/planning/multi-event/dag.md), [splits](../../docs/planning/multi-event/splits.md), [validator output](../../docs/planning/multi-event/validator.md)
