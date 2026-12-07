# Spec 02 — Results while judging (contract and API)

**Status:** Done
**Depends on:** Spec 00
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../packages/contracts/src/results.ts`, `../packages/contracts/src/results.test.ts`, `../apps/api/src/features/results/routes.ts`, `../apps/api/src/features/results/results.test.ts`, `ux-overhaul/inventory/02-results-while-judging.md`
**Reuses:** `../packages/contracts/src/ranking.ts`, `../apps/api/src/features/lifecycle/event-scope.ts`

## Goal

The organizer can read standings while judging (decision 8): the results endpoint answers for Judging and Completed events, ranks only teams with every ballot in, and lists the rest as waiting.

## Scope

- **Contract:** `resultsSchema.status` accepts `JUDGING` and `COMPLETED`; add `final` (true only when Completed) and `waiting`: active teams that are not ranked yet, each with id, name, project, pitch order and submitted count, ordered by pitch order. Ranked rows keep today's fields.
- **API (`GET /organizer/results/:eventId`):** Setup → still 409 `RESULTS_NOT_READY`. Judging → ranked rows from `rankResults` over active teams and the live panel, plus `waiting`. Completed → as today with `final: true` and `waiting` empty. Inactive teams never appear. Keep `Cache-Control: no-store` and the serializable read.
- Judge-side standings are unchanged.

## Explicit non-scope

- The Results screen → spec 14. CSV export of a non-final result is not offered → spec 14 hides it.

## Reuse first

- `rankResults` decides ranks and ties; do not re-implement ranking. `requireEventById` for the event.

## Steps

1. Contract and its tests.
2. Route change and tests (PostgreSQL test DB).
3. Inventory fragment.

## Done when

- [x] `npm test -- packages/contracts/src/results.test.ts` passes: a Judging payload with `final: false` and a waiting list parses; Completed with waiting entries is rejected. [unit]
- [x] `npm test -- apps/api/src/features/results/results.test.ts` passes: Setup → 409; Judging with 3 teams (one fully scored, one partly, one none) → one ranked row and two waiting with counts; Completed result unchanged and `final: true`; inactive teams absent. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Contract tests 5/5; API tests 10/10 with the disposable PostgreSQL fixture; whole suite 364/364. Typecheck, lint and build passed. The schema accepts the old completed response shape and fills in the new final metadata for existing readers.
