# Spec 63 — Current event resolution and the judge guard

**Status:** Done
**Depends on:** Spec 60
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/features/lifecycle/event-scope.ts`, `../apps/api/src/features/lifecycle/event-scope.test.ts`, `../apps/api/src/features/lifecycle/routes.ts`, `../apps/api/src/features/session/boundary.ts`, `multi-event/inventory/63-current-event-resolution.md`
**Reuses:** `../apps/api/src/features/lifecycle/service.ts`, `../apps/api/src/app/host.ts`, `ARCHITECTURE.md#event-resolution-spec-63`

## Goal

One place finds "the current event" and "an event by id". The control room runs on the current event. A judge whose event is not current gets a clear refusal instead of someone else's data.

## Scope

- **`lifecycle/event-scope.ts`** (new): *current event* — the competition marked current, or 404 `COMPETITION_NOT_FOUND` ("There is no current event. Create one in Events."); *event by id* — validates the id as a UUID and returns the competition, or 404 `EVENT_NOT_FOUND`; *assert not completed* — 409 `EVENT_COMPLETED` ("This event is completed and read-only.").
- **`lifecycle/routes.ts`**: every route uses the current event instead of `COMPETITION_SLUG`. `loadPresentation` (owned by spec 69) still takes a slug: pass the current event's own slug, which stays unique. Starting judging requires three active judges, at least one active team and **at least one active criterion**; remove the comparison with the RIXON 26 rubric (rule 6).
- **`session/boundary.ts#requireJudgeAssignment`**: when the judge has no assignment in the given event but has one in another event, refuse with 403 `EVENT_NOT_CURRENT`. The message names that event and its state: "RIXON 26 has ended. Thank you for judging." for completed, "Health-Tech Sprint hasn't opened yet." for Setup. Keep `NOT_ASSIGNED` for a judge with no assignment anywhere or a paused account.

## Explicit non-scope

- Judge reads, ballots and standings using the current event → spec 64.
- Removing `currentCompetition` and `COMPETITION_SLUG` → spec 69.
- The start-rule message in `nextCompetitionState` (`lifecycle/service.ts`) → spec 69.
- The judge's "event ended" screen → spec 78.

## Reuse first

- Keep `retrySerializable`, `loadPresentation` and `selectPresenter` from `lifecycle/service.ts`; change their callers only, not them.
- `HttpError` from `app/host.ts` for every refusal.

## Steps

1. Write `event-scope.ts` and its tests (mock the Prisma calls the way `lifecycle.test.ts` does).
2. Switch `lifecycle/routes.ts` and replace the rubric check.
3. Extend `requireJudgeAssignment`; test the three outcomes.

## Done when

- [x] `npm test -- apps/api/src/features/lifecycle/event-scope.test.ts` passes: no current event → 404 `COMPETITION_NOT_FOUND`; a malformed or unknown id → 404 `EVENT_NOT_FOUND`; a completed event fails the not-completed check with 409. [unit]
- [x] The same file proves the start rule: three judges, one team and one custom criterion (not the RIXON 26 rubric) start judging; zero criteria → 409 `SETUP_INCOMPLETE`. [unit]
- [x] The same file proves the judge guard: assigned to the current event → allowed; assigned only to a completed event → 403 `EVENT_NOT_CURRENT` naming it and "has ended"; assigned only to a Setup event → "hasn't opened yet"; no assignment → 403 `NOT_ASSIGNED`. [unit]
- [x] `grep -n COMPETITION_SLUG apps/api/src/features/lifecycle/routes.ts` prints nothing. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused event-scope tests passed (14), including custom-rubric start, missing and malformed event lookup, and allowed, past, not-open, unassigned and paused judges. The lifecycle routes contain no `COMPETITION_SLUG`. Legacy judges with several assignments get the message for their newest assignment.

- **2026-12-04** — The W2 gate passed with 226 unit tests, typecheck, lint and build.

- **2026-12-05** — The W4 lifecycle call site now passes the resolved event into presentation. The focused event-scope suite passed 14 tests, including a single current-event lookup and the updated start-blocked message.
