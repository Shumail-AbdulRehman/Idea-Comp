# Judge panels + UX fixes — progress

| # | Spec | Status | Depends on | Model | Issue |
| --- | --- | --- | --- | --- | --- |
| 88 | [Judge panel and UX decisions](88-panel-and-ux-decisions.md) | Done | — | Heavy | — |
| 89 | [Panel schema: up to 20 judges](89-panel-schema.md) | Done | Spec 88 | Standard | — |
| 90 | [Average per judge in ranking and results contract](90-ranking-average.md) | Done | Spec 88 | Standard | — |
| 91 | [API rules for panels of any size](91-panel-api-rules.md) | Done | Spec 89, Spec 90 | Heavy | — |
| 92 | [Events button, event header and page heads](92-shell-and-page-head.md) | Done | Spec 88 | Standard | — |
| 93 | [Judges and Teams screens](93-judges-and-teams-screens.md) | Done | Spec 91, Spec 92 | Heavy | — |
| 94 | [Control room for any panel size](94-control-room.md) | Done | Spec 91, Spec 92 | Heavy | — |
| 95 | [Events list and Results](95-events-and-results.md) | Done | Spec 91, Spec 92 | Standard | — |
| 96 | [Judge-side standings for any panel size](96-judge-standings.md) | Done | Spec 90 | Standard | — |
| 97 | [Browser suite for judge panels and the UX fixes](97-e2e-suite.md) | Done | Spec 93, Spec 94, Spec 95, Spec 96 | Heavy | — |
| 98 | [Verification pass](98-verification-pass.md) | Done | 88-97 | Heavy | — |

## Status legend

Not started · In progress · Blocked · Done

## Log

- **2026-12-05** — Planned. Spec 88 Done (intake + the user's design decision).
- **2026-12-05** — Wave 1 passed. Specs 89, 90 and 92 are Done. 343 unit tests passed, plus typecheck, lint, build and the shell visual review.
- **2026-12-05** — Wave 2 passed. Specs 91 and 96 are Done. 352 unit tests passed, plus typecheck, lint, build and the seven-judge leaderboard visual review.
- **2026-12-05** — Wave 3 passed. Specs 93, 94 and 95 are Done. 362 unit tests passed, plus typecheck, lint, build and responsive organizer screen verification.
- **2026-12-05** — Wave 4 passed. Spec 97 is Done. 43 browser tests and 362 unit tests passed, plus typecheck, lint and build.
- **2026-12-05** — Wave 5 passed. Spec 98 is Done. The clean install passed 362 unit tests and 43 browser tests, plus typecheck, lint, build, migration rehearsal and the final visual audit.
