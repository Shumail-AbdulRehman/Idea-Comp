# Spec 09 — Organizer presentation and lifecycle rules

**Status:** Done
**Depends on:** Spec 08
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/api/src/features/lifecycle/`, `packages/contracts/src/lifecycle.ts`, `specs/inventory/09-session-control.md`
**Reuses:** `ARCHITECTURE.md`, `apps/api/src/features/session/`

## Goal

Control presenter changes, start, transactional close and reopen.

## Scope

- Start only with exactly three active assigned judges and valid active ordered teams and criteria. Record one audit entry and freeze protected configuration.
- Select, clear or advance the current team within the active roster. Prevent wrapping past the last team.
- List outstanding team and judge pairs without scores. Lock and verify every required pair at close, return actionable failure details, and preserve scores and rubric during reopen.

## Explicit non-scope

- Team and judge setup editing → spec 10.

## Reuse first

- Review `ARCHITECTURE.md`, `apps/api/src/features/session/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] lifecycle/lifecycle.test.ts proves setup requirements, presentation order boundaries, the all-ballot close rule and the reopen transition. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added scoped presenter and event transitions with transactional retries and audit. Unit and browser tests prove no wrap, live stage changes, the full close requirement and preservation on reopen.
