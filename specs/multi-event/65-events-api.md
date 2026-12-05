# Spec 65 — Events API

**Status:** Done
**Depends on:** Spec 61, Spec 63
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/features/events/routes.ts`, `../apps/api/src/features/events/service.ts`, `../apps/api/src/features/events/events.test.ts`, `multi-event/inventory/65-events-api.md`
**Reuses:** `../packages/contracts/src/events.ts` (spec 61), `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63), `../apps/api/src/features/lifecycle/service.ts`, `../apps/api/src/features/session/boundary.ts`

## Goal

The organizer can list every event, create one, read one, and make a Setup event current.

## Scope

A new feature at `/organizer/events`, organizer only, `no-store`, every write in `retrySerializable` with an audit row:

- **List** `GET /`: every non-demo event as the spec 61 summary, current first. Counts follow the existing rules: required ballots = judges × active teams; submitted counts only active teams. The winner is the rank-1 team (first by pitch order on a tie) of a completed event, using the existing ranking.
- **Read one** `GET /:eventId`: one summary; 404 `EVENT_NOT_FOUND`.
- **Create** `POST /`: status Setup, a unique slug made from the name (add -2, -3… on a clash), criteria copied from the source event (name, description, order, highest score; active ones only) or none. If no event exists yet the new one becomes current. Answers 201 with the summary. Audit `CREATE_EVENT`.
- **Make current** `POST /:eventId/current`: allowed only when the target is in Setup and the current event is not judging (rule 2). Otherwise 409 `CURRENT_EVENT_JUDGING` ("Close judging in <name> first.") or 409 `EVENT_NOT_IN_SETUP`. Clearing the old flag and setting the new one happen in one transaction. Audit `MAKE_CURRENT`.
- Deleting or renaming events is not offered (README Open questions).

## Explicit non-scope

- Criteria editing → spec 66. Teams and judges → spec 67.
- The Events screen → spec 72.

## Reuse first

- Copy the guard, `no-store` and transaction pattern from `configuration/routes.ts`.
- Event lookup only through `event-scope.ts`.

## Steps

1. Write the service (summaries, slug, copy, make-current rule) with pure helpers where possible.
2. Write the routes and tests.

## Done when

- [x] `npm test -- apps/api/src/features/events/events.test.ts` passes: list puts the current event first and reports active/total teams and ballots; a judge gets 403 and no session 401. [unit]
- [x] The same file: create with "copy from" copies four active criteria with their highest scores and no teams or judges; create with "none" makes zero; two events named "Demo Day" get distinct slugs; the first event ever created is current. [unit]
- [x] The same file: make current succeeds for a Setup event when the current one is completed; refuses with `CURRENT_EVENT_JUDGING` while the current one judges; refuses a completed target with `EVENT_NOT_IN_SETUP`; afterwards exactly one event is current. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — The Events API focused suite passed 14 tests in 1 file, covering organizer access, event counts, tied winners, event creation with copied or empty criteria, slug conflicts and switching the current event.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
