# Organizer navigation redesign — progress

| # | Spec | Status | Depends on | Model | Issue |
| --- | --- | --- | --- | --- | --- |
| 81 | [Organizer navigation decision](81-navigation-decision.md) | Done | — | Heavy | — |
| 82 | [Global top bar, event header and event tabs](82-organizer-navigation.md) | Done | Spec 81 | Heavy | — |
| 83 | [Events and Criteria screens: UX pass](83-events-criteria-ux.md) | Done | Spec 82 | Heavy | — |
| 84 | [Control room, Teams, Judges and Results: UX pass](84-event-pages-ux.md) | Done | Spec 82 | Heavy | — |
| 85 | [Browser suite for the new navigation](85-e2e-suite.md) | Done | Spec 83, Spec 84 | Heavy | — |
| 86 | [Verification pass](86-verification-pass.md) | In progress | 81-85 | Heavy | — |

## Status legend

Not started · In progress · Blocked · Done

## Log

- **2026-12-05** — Planned from the user's navigation choice. Spec 81 is Done.
- **2026-12-05** — Wave 1 blocked. Spec 82 navigation, focused tests, build checks and screenshots are in place. The whole unit suite requires alignment in tests owned by specs 83 and 84 before the wave can pass.
- **2026-12-05** — Wave 1 passed under the resume rule. The 14 focused tests, typecheck, lint and build passed. Of 329 whole-suite tests, 323 passed. The six failures and two router fixture errors are in files owned by specs 83 and 84.
- **2026-12-05** — Wave 2 passed. All 57 focused screen tests and all 335 unit tests passed. Typecheck, lint and build passed. The screenshot review covered all six organizer screens at each required size.
- **2026-12-05** — Wave 3 passed. All 38 browser tests and 335 unit tests passed, including the five new navigation flows. Typecheck, lint and build passed.
- **2026-12-05** — Wave 4 passed: clean install, 335 unit and 38 browser tests, typecheck, lint, build. All specs Done.
