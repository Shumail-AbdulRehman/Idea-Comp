# Spec 10 — Competition configuration and roster API

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/api/src/features/configuration/`, `packages/contracts/src/configuration.ts`, `specs/inventory/10-event-configuration.md`
**Reuses:** `ARCHITECTURE.md`, `apps/api/src/features/session/`

## Goal

Let organizers replace demo branding, judges, teams and evaluation criteria.

## Scope

- Provide role-checked event metadata, team and judge commands plus a read-only official rubric. Validate reorder collisions and setup preconditions. After start allow only the descriptive fields in the product plan.
- Support CSV preview with row-level errors and atomic roster import from valid normalized input. Keep existing roster untouched if any row fails.
- Hash initial and replacement judge credentials server-side and revoke affected sessions. Audit records contain identity and operation, with no plaintext credentials.

## Explicit non-scope

- Organizer configuration screen → spec 22.

## Reuse first

- Review `ARCHITECTURE.md`, `apps/api/src/features/session/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] configuration/configuration.test.ts checks CSV parsing, malformed and duplicate rows, setup locking and the sole official rubric. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added organizer-only setup and atomic validated CSV replacement. Teams and assignment structure lock after start. The server exposes the supplied RIXON 26 rubric read-only. Verified row validation and locked state in browser.
