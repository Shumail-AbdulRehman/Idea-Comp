# Spec 12 — Judge dashboard and team reads

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/api/src/features/judge-read/`, `packages/contracts/src/teams.ts`, `specs/inventory/12-judge-read-model.md`
**Reuses:** `ARCHITECTURE.md`, `packages/contracts/src/dashboard.ts`, `apps/api/src/features/session/`

## Goal

Return scoped presenter, progress, queue and ballot statuses for each judge.

## Scope

- Project only teams and ballots the assigned judge is permitted to see. Map submitted, draft and untouched counts without double counting.
- Return ordered upcoming teams, status-aware presenter action input and recent submitted totals with stable identifiers.
- Expose the participating team query and sortable status data without reading other judges’ drafts or remarks. Separate projection from route validation.

## Explicit non-scope

- Front-end resource wiring and team directory → spec 17 and spec 18.

## Reuse first

- Review `ARCHITECTURE.md`, `packages/contracts/src/dashboard.ts`, `apps/api/src/features/session/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] judge-read/judge-read.test.ts proves isolated judge totals, accurate queue order and correct absent presenter data. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added authorized dashboard and team projections. Scopes personal draft state and recent results to the current judge; exposes panel completion counts without peer remarks.
