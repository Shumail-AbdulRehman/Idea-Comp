# Spec 67 — Teams and judges API per event, with live team changes

**Status:** Not started
**Depends on:** Spec 63
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../packages/contracts/src/configuration.ts`, `../apps/api/src/features/configuration/routes.ts`, `../apps/api/src/features/configuration/service.ts`, `../apps/api/src/features/configuration/configuration.test.ts`, `multi-event/inventory/67-roster-api-per-event.md`
**Reuses:** `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63), `../packages/contracts/src/configuration.ts`, `../apps/api/src/features/lifecycle/service.ts`

## Goal

The organizer sets up any event's teams and judges by event id, and can change teams while judging is running (rule 7), without ever destroying submitted scores.

## Scope

- Every existing setup route moves under `/:eventId` inside the `/organizer/setup` feature: `GET /:eventId`, `PATCH /:eventId/branding`, `POST /:eventId/teams`, `PATCH /:eventId/teams/:id`, `DELETE /:eventId/teams/:id`, `POST /:eventId/csv/preview`, `POST /:eventId/csv/import`, `POST /:eventId/judges`, `PATCH /:eventId/judges/:id`, `DELETE /:eventId/judges/:id`. The old event-less paths are removed. `readSetup` takes an event, not a slug.
- **Teams, Setup and Judging**: add, edit every field including pitch number and entry ID, activate, deactivate. Pitch number and entry ID stay unique per event (existing 409 `DUPLICATE_VALUE`).
- **Delete** in Setup or Judging: refused with 409 `TEAM_HAS_SCORES` ("Judges have submitted scores for <team>. Deactivate it instead.") when the team has any submitted ballot; otherwise deletes as today.
- **Deactivate the team on stage**: also clears the stage in the same transaction.
- **Completed**: every write gives 409 `EVENT_COMPLETED`; reads keep working.
- CSV preview/import, judge add and judge remove stay Setup-only (`CONFIGURATION_LOCKED`, message reworded to name what is locked). Judge rename, password reset and pause keep working while judging.
- The setup view's teams each carry their number of submitted ballots (contract `setupSchema` in `configuration.ts`), so the Teams screen can choose the right delete dialog.
- Audit operations unchanged, plus `DEACTIVATE_TEAM` / `ACTIVATE_TEAM` when the active flag changes.
- Copying teams between events is not offered (rule 3).

## Explicit non-scope

- The Teams and Judges screens → spec 75.
- The workbook importer CLI → spec 69.

## Reuse first

- Keep `reviewCsv`, the member/team-size checks and the `P2002` → `DUPLICATE_VALUE` mapping as they are.
- `event by id` and `assert not completed` from `event-scope.ts`.

## Steps

1. Replace slug lookups with the event id and narrow `assertSetup` to CSV and judge add/remove.
2. Add the delete guard, the stage clear and the completed lock.
3. Update the existing tests to the new paths and add the new cases.

## Done when

- [ ] `npm test -- apps/api/src/features/configuration/configuration.test.ts` passes: while judging, adding a team, changing its pitch number, deactivating and re-activating it succeed. [unit]
- [ ] The same file: deleting a team with one submitted ballot gives 409 `TEAM_HAS_SCORES` and the team still exists; deleting one with none succeeds while judging. [unit]
- [ ] The same file: deactivating the team on stage clears the stage; every write on a completed event gives 409 `EVENT_COMPLETED`; CSV import and judge add while judging give 409 `CONFIGURATION_LOCKED`; two events can each have a team with pitch number 1; the setup view reports each team's submitted ballots. [unit]
- [ ] `grep -n COMPETITION_SLUG apps/api/src/features/configuration/routes.ts apps/api/src/features/configuration/service.ts` prints nothing. [static]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
