# Spec 62 — Per-criterion scoring in the contracts

**Status:** Done
**Depends on:** Spec 59
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../packages/contracts/src/ranking.ts`, `../packages/contracts/src/ranking.test.ts`, `../packages/contracts/src/ballot.ts`, `../packages/contracts/src/ballot.test.ts`, `../apps/web/src/features/evaluation/unsent-scores.ts`, `../apps/web/src/features/evaluation/unsent-scores.test.ts`, `multi-event/inventory/62-scoring-maxima-contracts.md`
**Reuses:** `../packages/contracts/src/results.ts`, `../packages/contracts/src/standings.ts`

## Goal

The shared contracts can describe criteria with different highest scores, without breaking any caller that has not been converted yet.

## Scope

- **`ballot.ts`**: a score's points become an integer from 1 to 10 at the schema level (the per-criterion limit is checked by the API, spec 64). Each criterion in the ballot response gains its highest score; when absent it reads as 5, so the current API keeps passing until spec 64 sends it.
- **`ranking.ts`**: `rankStandings` and `rankResults` accept the per-judge maximum as an optional extra input. When it is given, the maximum and percentages use it; when it is not, they keep today's "criteria × 5". Ranks, ties and visibility rules do not change.
- Existing ranking tests stay unchanged and passing.
- Unsent-score storage keeps its existing 1–5 validation for callers without criterion maxima. Callers with maxima can load the valid picks from a mixed-scale draft.

## Explicit non-scope

- Sending the highest score from the API and validating points against it → spec 64.
- Results using the real maximum → spec 68.
- The scorecard showing 1–N → spec 77.

## Reuse first

- Extend the existing functions; do not add parallel ranking functions.

## Steps

1. Update `ballot.ts` and add `ballot.test.ts`.
2. Add the optional maximum to both ranking functions and new cases to `ranking.test.ts`.

## Done when

- [x] `npm test -- packages/contracts/src/ballot.test.ts` passes: points 0 and 11 rejected, 10 accepted; a criterion without a highest score parses as 5. [unit]
- [x] `npm test -- packages/contracts/src/ranking.test.ts` passes: the old cases unchanged, plus a case where a per-judge maximum of 55 gives a team maximum of 165 and the right percentage. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused ballot and ranking tests passed (7 each). The first W1 gate exposed a saved-draft regression from sharing the widened ballot schema. Added draft storage and its tests to this spec's ownership to preserve legacy 1–5 reads and accept per-criterion limits. The focused storage suite passed (13) and evaluation passed (6). The W1 retry passed with 200 unit tests, typecheck, lint and build.
