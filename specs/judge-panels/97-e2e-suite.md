# Spec 97 — Browser suite for judge panels and the UX fixes

**Status:** Done
**Depends on:** Spec 93, Spec 94, Spec 95, Spec 96
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/judge-panels.spec.ts`, `../e2e/fixtures.ts`, `../e2e/data.ts`, `../e2e/judging.spec.ts`, `../e2e/organizer.spec.ts`, `../e2e/multi-event.spec.ts`, `../e2e/nav-redesign.spec.ts`, `../e2e/redesign.spec.ts`, `judge-panels/inventory/97-e2e-suite.md`
**Reuses:** `../playwright.config.ts`

## Goal

The whole browser suite passes with panels of any size and the moved buttons.

## Scope

Update existing tests that assumed three judges or the old button places (fix tests, never the app; an app bug becomes a new spec named in the Log). New `judge-panels.spec.ts`:

| # | Flow | Proves |
| --- | --- | --- |
| 1 | Setup event: add 1 judge, 1 team, criteria; open judging | 1-judge events work |
| 2 | Add 5 judges, open judging, add a 6th mid-judging | Close waits for the 6th judge's ballots |
| 3 | Try to remove a judge who submitted | Reason shown, judge stays |
| 4 | All ballots in → close → Results | Average per judge and six judge totals shown |
| 5 | Top bar and page heads | Events is a button; primary actions aligned; no sideways scroll at 1440/1024/390 |

## Explicit non-scope

- Final re-check → spec 98.

## Steps

1. Run the suite and fix outdated tests.
2. Write the five flows.
3. Run everything.

## Done when

- [x] `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome PITCHRANK_E2E_DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_e2e npm run test:e2e` passes with 0 failures including the five new flows; counts in the Log. [e2e]
- [x] `npm test` (whole unit suite) passes with 0 failures. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 43 browser tests passed, including five new panel and placement flows. A fixture failure in the first run was fixed by removing the temporary replacement judge so the worker’s shared judge session remains valid. The rerun also passed 362 unit tests, typecheck, lint and build. Captures are under output/judge-panels/97/.
