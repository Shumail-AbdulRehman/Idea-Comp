# Spec 46 — Results contract and endpoint

**Status:** Done
**Depends on:** Spec 42
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../packages/contracts/src/results.ts`, `../packages/contracts/src/results.test.ts`, `../packages/contracts/src/ranking.ts`, `../apps/api/src/features/results/routes.ts`, `../apps/api/src/features/results/results.test.ts`, `ui-redesign/inventory/46-results-api.md`
**Reuses:** `../apps/api/src/features/standings/routes.ts`, `../apps/api/src/features/session/boundary.ts`, `../apps/api/src/features/lifecycle/service.ts`

## Goal

Give the organizer the final standings, with each judge's total, once judging has closed.

## Scope

- **Contract `results.ts`**: the event name and status, the panel (judge id, name, seat), the maximum per judge and in total, and each team's id, name, project, pitch order, rank, tied flag, total, percentage and per-judge totals.
- **Endpoint**: a new API feature at `/results`, readable by an organizer only. It answers 409 with a clear message until the event status is `COMPLETED`. Judges get 403.
- Rank with the dense-rank rule in `ranking.ts`. If that file only offers a viewer-scoped entry point, add a viewer-free export beside it and keep `rankStandings` unchanged.
- The response is `no-store` and is validated by the contract before sending, the same way standings does it.

## Explicit non-scope

- The Results screen, CSV and print → spec 56.
- What judges see on the leaderboard (it keeps the existing standings visibility rule) → spec 51.

## Reuse first

- Copy the competition lookup, serializable retry and role guard pattern from `standings/routes.ts`.

## Steps

1. Add the contract and its test.
2. Add the viewer-free ranking export if it is needed.
3. Add the feature and its route tests.

## Done when

- [x] `npm test -- packages/contracts/src/results.test.ts` passes. It checks that ties share a rank and the next rank is dense, and that the totals add up to the per-judge totals. [unit]
- [x] `npm test -- apps/api/src/features/results/results.test.ts` passes. It checks 409 before close, 403 for a judge, 401 without a session, and a correct ranked body after close. [unit]
- [x] Existing ranking and standings tests still pass unchanged. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Focused Results contract, API, ranking and standings checks: 17 passed across 5 files. The endpoint only publishes a completed competition to an organizer, and its panel and judge totals follow seat order. Wave 1: 86 unit tests passed, 6 optional PostgreSQL tests skipped, 0 failures. Typecheck, lint and build passed.
