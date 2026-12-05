# Spec 64 — Judge reads, ballots and standings on the current event

**Status:** Done
**Depends on:** Spec 62, Spec 63
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/features/ballot/routes.ts`, `../apps/api/src/features/ballot/service.ts`, `../apps/api/src/features/ballot/ballot.test.ts`, `../apps/api/src/features/judge-read/routes.ts`, `../apps/api/src/features/judge-read/service.ts`, `../apps/api/src/features/judge-read/judge-read.test.ts`, `../apps/api/src/features/standings/routes.ts`, `multi-event/inventory/64-judge-side-scoring.md`
**Reuses:** `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63), `../packages/contracts/src/ballot.ts` (spec 62), `../packages/contracts/src/ranking.ts` (spec 62)

## Goal

Everything a judge reads or writes comes from the current event, and every score respects its criterion's highest score.

## Scope

- **Ballots** (`ballot/routes.ts`, `ballot/service.ts`): use the current event. Send each criterion's highest score in the ballot response. On submit, each score must be a whole number from 1 to that criterion's highest score; otherwise 400 `INVALID_SCORE` with "Each score must be a whole number from 1 to the criterion's highest score."
- **Judge reads** (`judge-read/routes.ts`, `judge-read/service.ts`): use the current event; a judge's maximum (`maxScore`) is the sum of the active criteria's highest scores, not "count × 5".
- **Standings** (`standings/routes.ts`): use the current event; pass the real per-judge maximum to `rankStandings`.
- An inactive team stays invisible to judges and cannot be scored (it already is: keep a test proving it).

## Explicit non-scope

- Organizer results → spec 68.
- The scorecard UI for 1–N → spec 77.
- Removing the slug argument from `currentCompetition` → spec 69 (these files stop calling it here).

## Reuse first

- `requireJudgeAssignment` (spec 63) gives the `EVENT_NOT_CURRENT` refusal; do not re-implement it.
- Keep the dense ranking and visibility logic in `ranking.ts`; only pass the maximum.

## Steps

1. Switch the three features to the current event.
2. Carry the highest score through ballot reads and validation.
3. Replace "× 5" maxima; update and extend the tests.

## Done when

- [x] `npm test -- apps/api/src/features/ballot/ballot.test.ts` passes: a criterion with highest score 10 accepts 10 and refuses 11; a 1–5 criterion refuses 6; the response carries each criterion's highest score; a submit for an inactive team is refused. [unit]
- [x] `npm test -- apps/api/src/features/judge-read/judge-read.test.ts` passes: with criteria of highest 5, 5 and 10 the dashboard `maxScore` is 20; a judge of a completed non-current event gets 403 `EVENT_NOT_CURRENT`. [unit]
- [x] `grep -rn "COMPETITION_SLUG\|\* 5" apps/api/src/features/ballot apps/api/src/features/judge-read apps/api/src/features/standings` prints nothing outside tests. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — Ballot and judge-read focused suites passed 21 tests across 2 files (10 ballot, 11 judge-read), including mixed maxima, inactive teams, standings and the non-current judge guard. The production slug and fixed-scale scan found no matches.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
