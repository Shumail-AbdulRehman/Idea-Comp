# Many events — progress

| # | Spec | Status | Depends on | Model | Issue |
| --- | --- | --- | --- | --- | --- |
| 59 | [Many-events decisions](59-multi-event-decisions.md) | Done | — | Heavy | — |
| 60 | [Current event and highest score in the data model](60-event-data-model.md) | Done | Spec 59 | Heavy | — |
| 61 | [Event and criteria contracts](61-event-criteria-contracts.md) | Done | Spec 59 | Standard | — |
| 62 | [Per-criterion scoring in the contracts](62-scoring-maxima-contracts.md) | Done | Spec 59 | Heavy | — |
| 63 | [Current event resolution and the judge guard](63-current-event-resolution.md) | Done | Spec 60 | Heavy | — |
| 64 | [Judge reads, ballots and standings on the current event](64-judge-side-scoring.md) | Done | Spec 62, Spec 63 | Heavy | — |
| 65 | [Events API](65-events-api.md) | Done | Spec 61, Spec 63 | Heavy | — |
| 66 | [Criteria API](66-criteria-api.md) | Done | Spec 61, Spec 63 | Standard | — |
| 67 | [Teams and judges API per event, with live team changes](67-roster-api-per-event.md) | Done | Spec 63 | Heavy | — |
| 68 | [Results API per event](68-results-api-per-event.md) | Done | Spec 62, Spec 63 | Standard | — |
| 69 | [Retire COMPETITION_SLUG: bootstrap, importer and config](69-retire-event-slug.md) | Done | Spec 64, Spec 65, Spec 67, Spec 68 | Standard | — |
| 70 | [Organizer bar: Criteria tab, event switcher, read-only banner, danger button](70-shell-and-primitives.md) | Done | Spec 59 | Heavy | — |
| 71 | [Organizer event context](71-organizer-event-context.md) | Done | Spec 61, Spec 70 | Heavy | — |
| 72 | [Events screen](72-events-screen.md) | Done | Spec 71 | Standard | — |
| 73 | [Criteria screen](73-criteria-screen.md) | Done | Spec 71 | Standard | — |
| 74 | [Control room on the event's own page](74-control-room-current-event.md) | Done | Spec 71 | Standard | — |
| 75 | [Teams and Judges screens per event, live team changes](75-organizer-rosters-per-event.md) | Done | Spec 67, Spec 71 | Heavy | — |
| 76 | [Results per event and the past-event view](76-results-and-past-events.md) | Done | Spec 68, Spec 71 | Standard | — |
| 77 | [Scorecard with each criterion's own scale](77-scorecard-scale.md) | Done | Spec 62 | Standard | — |
| 78 | [Judge screen for an event that is not current](78-judge-event-closed.md) | Done | Spec 63 | Standard | — |
| 79 | [Many-events browser suite](79-e2e-suite.md) | Done | Spec 66, Spec 69, Spec 72, Spec 73, Spec 74, Spec 75, Spec 76, Spec 77, Spec 78 | Heavy | — |
| 80 | [Verification pass](80-verification-pass.md) | Done | 59-79 | Heavy | — |

## Status legend

Not started · In progress · Blocked · Done

## Log

- **2026-12-04** — Planned from the approved `design/r3/v3` and the intake answers. Spec 59 records the decisions and is Done.
- **2026-12-04** — W1 passed: 200 unit tests in 35 files, typecheck, lint and build. Specs 60, 61, 62 and 70 complete.
- **2026-12-04** — W2 passed: 226 unit tests in 37 files, typecheck, lint and build. Specs 63, 71 and 77 complete.
- **2026-12-05** — W3 passed: 317 unit tests in 42 files, typecheck, lint and build. Specs 64, 65, 66, 67, 68, 72, 73, 74 and 78 complete.
- **2026-12-05** — W4 passed: 332 unit tests in 42 files, typecheck, lint and build. Specs 69, 75 and 76 complete.
- **2026-12-05** — W5 passed: 332 unit tests in 42 files, 33 browser tests including the 11 multi-event flows, typecheck, lint and build. Spec 79 complete.
- **2026-12-05** — W6 passed: clean install, 332 unit tests in 42 files, 33 browser tests on a fresh disposable database, typecheck, lint, build, migration rehearsal and final visual review. Spec 80 complete.
