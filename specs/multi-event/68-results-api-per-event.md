# Spec 68 — Results API per event

**Status:** Done
**Depends on:** Spec 62, Spec 63
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/api/src/features/results/routes.ts`, `../apps/api/src/features/results/results.test.ts`, `multi-event/inventory/68-results-api-per-event.md`
**Reuses:** `../packages/contracts/src/results.ts`, `../packages/contracts/src/ranking.ts` (spec 62), `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63)

## Goal

The organizer can read the final results of any completed event, current or past, with the real maximum.

## Scope

- The endpoint becomes `GET /results/:eventId`; `GET /results` without an id is removed.
- 409 `RESULTS_NOT_READY` until that event is completed; 404 `EVENT_NOT_FOUND` for an unknown id; judges 403.
- The per-judge maximum is the sum of the event's active criteria's highest scores, passed to `rankResults`; the team maximum and percentages follow.
- Body shape unchanged (`resultsSchema`).
- The test stops passing `COMPETITION_SLUG` to `readConfig`.

## Explicit non-scope

- The Results screen and past-event view → spec 76.
- Judges' standings → spec 64.

## Reuse first

- Keep the existing query, panel order and `no-store`; change only the event lookup and the maximum.

## Steps

1. Switch to `event by id` and the real maximum.
2. Update and extend the tests.

## Done when

- [x] `npm test -- apps/api/src/features/results/results.test.ts` passes: two completed events return their own teams and totals; a Setup event gives 409 `RESULTS_NOT_READY`; an unknown id 404; a judge 403. [unit]
- [x] The same file: with criteria of highest 5 × 9 and 10 × 1 the body reports a per-judge maximum of 55 and a total maximum of 165. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — The Results API focused suite passed 9 tests in 1 file, covering event isolation, organizer access and mixed-rubric totals of 55 per judge and 165 per team.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
