# Spec 85 — Browser suite for the new navigation

**Status:** In progress
**Depends on:** Spec 83, Spec 84
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/nav-redesign.spec.ts`, `../e2e/multi-event.spec.ts`, `../e2e/organizer.spec.ts`, `../e2e/redesign.spec.ts`, `../e2e/judging.spec.ts`, `../e2e/fixtures.ts`, `nav-redesign/inventory/85-e2e-suite.md`
**Reuses:** `../playwright.config.ts`

## Goal

The whole browser suite passes on the new navigation, with new tests for it.

## Scope

- Update existing tests that clicked the old top-bar tabs or the read-only banner. Fix tests, never the app; an app bug becomes a new spec, named in the Log.
- New `nav-redesign.spec.ts`:

| # | Flow | Proves |
| --- | --- | --- |
| 1 | Organizer signs in | Lands on the current event; top bar has only Events and the account |
| 2 | Events → open a Setup event | Header shows "Events / <name>", four tabs, Make current |
| 3 | Open a completed past event | "Read only" chip, no Control room tab, no banner |
| 4 | Judges tab of a new event | "Judges for <name>", per-event line, empty state |
| 5 | Viewports | Every organizer page fits 1440, 1024 and 390 with no sideways scroll; event tabs scroll on phones |

## Explicit non-scope

- Final re-check → spec 86.

## Steps

1. Run the suite; fix the outdated selectors; write the five flows; run everything.

## Done when

- [ ] `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome PITCHRANK_E2E_DATABASE_URL=<disposable _e2e db> npm run test:e2e` passes with 0 failures, including the five new flows; counts in the Log. [e2e]
- [ ] `npm test` (whole unit suite) passes with 0 failures. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]

## Log

- **2026-12-05** — Started Wave 3 after the screen changes and the Wave 2 verification passed.
