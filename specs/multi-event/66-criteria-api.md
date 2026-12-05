# Spec 66 — Criteria API

**Status:** Done
**Depends on:** Spec 61, Spec 63
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/api/src/features/criteria/routes.ts`, `../apps/api/src/features/criteria/criteria.test.ts`, `multi-event/inventory/66-criteria-api.md`
**Reuses:** `../packages/contracts/src/criteria.ts` (spec 61), `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63), `../apps/api/src/features/lifecycle/service.ts`, `../apps/api/src/features/session/boundary.ts`

## Goal

The organizer can read and change any event's criteria, within the rules of rule 6 in spec 59.

## Scope

A new feature at `/organizer/criteria`, organizer only, `no-store`, writes in `retrySerializable` with audit rows. Every route answers with the spec 61 criteria view of that event.

- `GET /:eventId` — the active criteria in order, the per-judge sum and the edit mode.
- `POST /:eventId` — add at the end. Setup only.
- `PATCH /:eventId/:criterionId` — Setup: name, description, highest score. Judging: name and description only; a highest-score change is 409 `CRITERIA_LOCKED` ("Points are locked while judging is open so submitted ballots stay valid."). Completed: 409 `EVENT_COMPLETED`.
- `PUT /:eventId/order` — the full ordered id list; must match the active criteria exactly, else 400. Setup only.
- `DELETE /:eventId/:criterionId` — Setup only. Deletes the row (no ballots can exist in Setup).
- Any structural change outside Setup is 409 `CRITERIA_LOCKED`. Reorders rewrite display order inside one transaction so the unique order per event never clashes.
- Audit operations: `ADD_CRITERION`, `EDIT_CRITERION`, `REORDER_CRITERIA`, `REMOVE_CRITERION`.
- Inactive criteria in old data stay as they are and are not listed (README Known gaps).

## Explicit non-scope

- Copying criteria into a new event → spec 65.
- The Criteria screen → spec 73.

## Reuse first

- The guard, `no-store` and `HttpError` patterns from `configuration/routes.ts`.
- Mode from the spec 61 status → mode function, not a second copy of the rule.

## Steps

1. Write the routes with the status checks.
2. Write tests with a mocked transaction client, as the configuration tests do.

## Done when

- [x] `npm test -- apps/api/src/features/criteria/criteria.test.ts` passes: in Setup add, edit (incl. highest score), reorder and delete each work and return the new order and sum. [unit]
- [x] The same file: while judging, a name edit works but highest score, add, reorder and delete give 409 `CRITERIA_LOCKED`; on a completed event every write gives 409 `EVENT_COMPLETED`. [unit]
- [x] The same file: a reorder list with a missing or foreign id gives 400; a judge gets 403; an unknown event 404. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — The Criteria API focused suite passed 23 tests in 1 file, covering setup writes, recalculated maxima, wording-only edits, completed-event locks, reorder validation and access guards.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
