# UX overhaul — progress

| # | Spec | Status | Depends on | Model | Issue |
| --- | --- | --- | --- | --- | --- |
| 00 | [UX overhaul decisions](00-ux-overhaul-decisions.md) | Done | — | Heavy | — |
| 01 | [Tokens, motion and browser surfaces](01-tokens-and-motion.md) | Done | Spec 00 | Standard | — |
| 02 | [Results while judging (contract and API)](02-results-while-judging.md) | Done | Spec 00 | Heavy | — |
| 03 | [Menu, drawer, dialog and toast primitives](03-menu-drawer-dialog.md) | Done | Spec 01 | Standard | — |
| 04 | [One bar, event switcher and tab row](04-shell-bar-and-tabs.md) | Done | Spec 03 | Heavy | — |
| 05 | [One skeleton per page](05-page-skeletons.md) | Done | Spec 01 | Standard | — |
| 06 | [Shared run-of-show strip](06-run-of-show.md) | Done | Spec 01 | Standard | — |
| 07 | [Sign-in page](07-sign-in.md) | Done | Spec 01 | Standard | — |
| 08 | [Frames keep the shell mounted](08-frames-and-loading-flow.md) | Done | Spec 04, Spec 05 | Heavy | — |
| 09 | [Events page](09-events-page.md) | Done | Spec 08 | Standard | — |
| 10 | [Setup checklist and the event root](10-setup-checklist.md) | Done | Spec 08 | Heavy | — |
| 11 | [Control room](11-control-room.md) | Done | Spec 06, Spec 08 | Heavy | — |
| 12 | [Teams and Judges pages](12-teams-and-judges.md) | Done | Spec 08 | Heavy | — |
| 13 | [Criteria page](13-criteria-page.md) | Done | Spec 08 | Standard | — |
| 14 | [Results: standings so far and final](14-results-page.md) | Done | Spec 02, Spec 08 | Standard | — |
| 15 | [Judge desk](15-judge-desk.md) | Done | Spec 06, Spec 08 | Standard | — |
| 16 | [Judge teams list](16-judge-teams.md) | Done | Spec 08 | Standard | — |
| 17 | [Team brief](17-team-brief.md) | Done | Spec 08 | Standard | — |
| 18 | [Scorecard restyle and phone dock](18-scorecard.md) | Done | Spec 08 | Standard | — |
| 19 | [Judge leaderboard](19-leaderboard.md) | Done | Spec 08 | Standard | — |
| 20 | [Browser suite for the UX overhaul](20-e2e-suite.md) | Done | Spec 07, Spec 09–19 | Heavy | — |
| 21 | [Verification pass](21-verification-pass.md) | Done | 00-20 | Heavy | — |

## Status legend

Not started · In progress · Blocked · Done

## Log

- **2026-12-07** — Planned from the approved r5 design (`design/r5/v3`). Spec 00 Done.

- **2026-12-07** — W1 passed. Specs 01 and 02 complete. 364/364 unit tests, typecheck, lint and build passed.

- **2026-12-07** — W2 gate passed with 372/372 unit tests, typecheck, lint and build. Specs 05–07 are complete. Spec 03 remains Blocked by the toast test outside its ownership.

- **2026-12-07** — W3 remains Blocked. 372/372 unit tests, typecheck, lint and build passed on the existing implementation. Spec 04 requires spec 03.

- **2026-12-07** — W4 remains Blocked. 372/372 unit tests, typecheck, lint and build passed on the existing implementation. Spec 08 requires spec 04.

- **2026-12-07** — W5 remains Blocked. 372/372 unit tests, typecheck, lint and build passed on the existing implementation. Specs 09–19 require spec 08.

- **2026-12-07** — W6 remains Blocked. 372/372 unit tests, typecheck, lint and build passed on the existing implementation. Spec 20 requires the screen specs.

- **2026-12-07** — W7 remains Blocked. 372/372 unit tests, typecheck, lint and build passed on the existing implementation. Spec 21 requires specs 01–20 to be complete.
- **2026-12-07** — Planner: spec 03 now owns `primitives.test.tsx` (toast timing test); 03 and everything blocked behind it reset to Not started.
- **2026-12-07** — W2 passed with spec 03 complete. 377/377 unit tests, typecheck, lint and build passed.
- **2026-12-07** — W3 passed. Spec 04 complete. 374/374 unit tests, typecheck, lint and build passed.
- **2026-12-07** — W4 passed. Spec 08 complete. 382/382 unit tests, typecheck, lint and build passed.
- **2026-12-08** — W5 passed. Specs 09–19 complete. 380/380 unit tests, typecheck, lint and build passed.
- **2026-12-08** — W6 passed. Spec 20 complete. 58/58 browser tests and 380/380 unit tests passed, along with typecheck, lint and build.
- **2026-12-08** — W7 passed. Spec 21 complete after a clean install. 58/58 browser tests and 380/380 unit tests passed, along with typecheck, lint and build. Loading and gallery differences are recorded in spec 21.
