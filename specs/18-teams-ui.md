# Spec 18 — Participating teams and My evaluations

**Status:** Done
**Depends on:** Spec 05, Spec 12, Spec 15
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/teams/`, `specs/inventory/18-teams-ui.md`
**Reuses:** `apps/web/src/shared/ui/`, `packages/contracts/src/teams.ts`, `DESIGN-SYSTEM.md#components-and-states`

## Goal

Make a judge’s assigned roster and personal ballot work easy to find.

## Scope

- Use one shared directory presentation for all teams and a filtered My Evaluations route.
- Support search, explicit statuses, presentation or status sorting, and pending panel counts. Keep role-permitted action text attached to the right team.
- Present desktop data as a table and reflow actions and status on phones. Provide empty, loading and error handling.

## Explicit non-scope

- Enter and submit criteria scores → spec 19.

## Reuse first

- Review `apps/web/src/shared/ui/`, `packages/contracts/src/teams.ts`, `DESIGN-SYSTEM.md#components-and-states` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] teams/teams.test.tsx confirms search, filtering, sort, and deep links reflect ballot state. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented the shared team directory and personal evaluation list. Component and browser checks cover search, status, pitch order and linking to the correct ballot.
