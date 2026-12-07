# Spec 90 — Average per judge in ranking and results contract

**Status:** Done
**Depends on:** Spec 88
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../packages/contracts/src/ranking.ts`, `../packages/contracts/src/ranking.test.ts`, `../packages/contracts/src/results.ts`, `../packages/contracts/src/results.test.ts`, `../packages/contracts/src/dashboard.ts`, `../packages/contracts/src/dashboard.test.ts`, `judge-panels/inventory/90-ranking-average.md`
**Reuses:** `../packages/contracts/src/ranking.ts`

## Goal

Contracts carry panels of 1–20 and give Results an average per judge.

## Scope

- `rankResults` adds `average` (total ÷ panel size, rounded to one decimal) to each placed row; ranking order and ties unchanged (by total).
- Results contract gains the `average` field.
- `dashboard.ts` `panelSize` max 3 → 20.
- Any other contract limit tied to three judges → 20.

## Explicit non-scope

- Sending it from the API → spec 91. Showing it → spec 96.

## Steps

1. Add the average and raise the panel limits.
2. Extend the contract tests.

## Done when

- [x] `npm test -- packages/contracts/src/ranking.test.ts` passes, including a 1-judge and a 7-judge event, and averages like 101/3 = 33.7. [unit]
- [x] `npm test -- packages/contracts/src/results.test.ts packages/contracts/src/dashboard.test.ts` passes with panel size 20 accepted and 21 rejected. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 17 focused contract tests passed. The whole unit run had 341 passing tests. Existing API and web Results fixtures were aligned with the required average field. After switching to the package import path for NodeNext, the focused tests, typecheck, lint and build passed.
