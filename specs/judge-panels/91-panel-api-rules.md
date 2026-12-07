# Spec 91 — API rules for panels of any size

**Status:** Done
**Depends on:** Spec 89, Spec 90
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/features/configuration/routes.ts`, `../apps/api/src/features/configuration/service.ts`, `../apps/api/src/features/configuration/configuration.test.ts`, `../apps/api/src/features/lifecycle/service.ts`, `../apps/api/src/features/lifecycle/lifecycle.test.ts`, `../apps/api/src/features/results/routes.ts`, `../apps/api/src/features/results/results.test.ts`, `../apps/api/src/features/judge-read/routes.ts`, `../apps/api/src/features/judge-read/judge-read.test.ts`, `judge-panels/inventory/91-panel-api-rules.md`
**Reuses:** `../apps/api/src/features/lifecycle/event-scope.ts`, `../apps/api/src/features/configuration/service.ts`

## Goal

The server follows rules 1–5 of spec 88 for any panel size.

## Scope

- **Add judge** (`POST /:eventId/judges`): allowed in Setup and Judging; refused when Completed (`EVENT_COMPLETED`). Takes the lowest free place 1–20; when 20 are filled refuse with `PANEL_FULL` and the message "This event already has 20 judges."
- **Remove judge**: allowed in Setup and Judging; refused with 409 `JUDGE_HAS_SCORES` when the judge has any submitted ballot; unsent drafts are deleted with the assignment. Completed → `EVENT_COMPLETED`.
- **Rename / regenerate login** unchanged.
- **Open judging**: at least 1 judge (not exactly 3), ≥1 active team, ≥1 criterion; message "Add at least one judge, one active team and one criterion."
- **Close judging**: every assigned judge × every active team submitted, any size.
- **Results** route sends `average` (spec 90). **Judge read** `panelSize` = current count (already counted; check the 3 cap is gone).
- Realtime: adding/removing a judge notifies the same channels as other setup changes.

## Explicit non-scope

- Screens → specs 93–96.

## Steps

1. Change add/remove/open/close rules.
2. Send `average` from Results.
3. Extend the API tests.

## Done when

- [x] `npm test -- apps/api/src/features/configuration/configuration.test.ts` passes, covering: add 20 judges then 21st → `PANEL_FULL`; add during Judging succeeds; remove a judge with a submitted ballot → `JUDGE_HAS_SCORES`; remove one with only drafts succeeds; Completed → `EVENT_COMPLETED`. [unit]
- [x] `npm test -- apps/api/src/features/lifecycle/lifecycle.test.ts` passes: opening with 1 judge works; closing waits for a judge added mid-judging. [unit]
- [x] `npm test -- apps/api/src/features/results/results.test.ts apps/api/src/features/judge-read/judge-read.test.ts` passes with a 7-judge event and `average` present. [unit]
- [x] `grep -rn "\[1, 2, 3\]\|judges.length !== 3" apps/api/src` prints nothing. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 71 focused API tests and 349 full-suite tests passed. Typecheck, lint and build passed. No fixed three-judge checks remain in the API. Updated the setup DTO for the judge roster counts and aligned Events and standings reads with the same live panel. The existing request invalidation and four-second polling cover panel changes.
