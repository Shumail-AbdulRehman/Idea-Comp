# Spec 79 — Many-events browser suite

**Status:** Done
**Depends on:** Spec 66, Spec 69, Spec 72, Spec 73, Spec 74, Spec 75, Spec 76, Spec 77, Spec 78
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/multi-event.spec.ts`, `../e2e/fixtures.ts`, `../e2e/data.ts`, `../e2e/organizer.spec.ts`, `../e2e/judging.spec.ts`, `../e2e/redesign.spec.ts`, `../playwright.config.ts`, `multi-event/inventory/79-e2e-suite.md`
**Reuses:** `../e2e/fixtures.ts`, `../design/r3/v3/index.html`

## Goal

Every multi-event flow is proven in a real browser against a disposable database, and the existing browser suite passes on the new URLs.

## Scope

- **Harness**: Playwright is installed and configured (`playwright.config.ts`, `e2e/fixtures.ts`). Remove `COMPETITION_SLUG` from the web server environment; fixtures create events through the database and mark one current. Keep the guard that the database name ends in `_e2e`.
- **Existing specs**: update `organizer.spec.ts`, `judging.spec.ts` and `redesign.spec.ts` to the event-scoped organizer URLs. Fix tests, never the app: an app bug becomes a new fix spec, named in the Log.
- **New `multi-event.spec.ts`**, one test per row:

| # | Flow | Proves |
| --- | --- | --- |
| 1 | Organizer creates an event copying RIXON criteria | Lands on its Criteria page with the copied list |
| 2 | Setup criteria: add, set highest score 10, reorder, remove | Totals strip updates; order persists after reload |
| 3 | Make current blocked while judging; allowed after close | Disabled reason, then the new event is current |
| 4 | Judge of the old (completed) event signs in | "This event has ended" screen, no data |
| 5 | Judges score a 1–10 criterion | Ten targets; total and results use the real maximum |
| 6 | While judging: add a team, deactivate it, re-activate it | Judge Teams list changes within one refresh |
| 7 | Delete a scored team while judging | "Can't be deleted" → Deactivate; team kept |
| 8 | Delete an unscored team while judging | Team gone |
| 9 | Criteria while judging | Wording edit works; no highest-score field |
| 10 | Open a past event from Events | Banner, no main tabs, results, read-only Teams |
| 11 | Viewports | Events, Criteria, Teams and Past event have no sideways scroll at 1440, 1024 and 390 |

## Explicit non-scope

- Re-checking every earlier `Done when` → spec 80.

## Steps

1. Update the harness and fixtures; run the old suite and fix its URLs.
2. Write the eleven flows; run the whole browser suite.

## Done when

- [x] `PITCHRANK_E2E_DATABASE_URL=<disposable _e2e db> npm run test:e2e` passes with 0 failures, including all eleven flows of `e2e/multi-event.spec.ts`; counts in the Log. [e2e]
- [x] `grep -n COMPETITION_SLUG playwright.config.ts e2e/*.ts` prints nothing. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Started W5 after the W4 gate.

- **2026-12-05** — The migrated existing suite passed 22 browser tests. The complete browser suite passed 33 tests with zero failures in 2.3 minutes on the disposable database using system Chrome. The eleven new scenarios verified event creation and switching, rubric changes and true 55/165 maxima, judge closure, live roster updates on the first subsequent poll, both delete cases and read-only archives. The selector scan found no `COMPETITION_SLUG` in the harness. Twelve viewport screenshots are in `output/multi-event/e2e-layouts/`. The W5 unit gate passed 332 tests in 42 files, typecheck, lint and build.
