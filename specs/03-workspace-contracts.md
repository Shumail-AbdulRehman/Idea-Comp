# Spec 03 — Shared workspace contracts

**Status:** Done
**Depends on:** Spec 01
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `packages/contracts/package.json`, `packages/contracts/src/index.ts`, `packages/contracts/src/dashboard.ts`, `packages/contracts/src/dashboard.test.ts`, `specs/inventory/03-workspace-contracts.md`
**Reuses:** `ARCHITECTURE.md`

## Goal

Define the vocabulary and DTO for the protected judge dashboard.

## Scope

- Define actor and competition roles, event statuses, team identity and stage snapshots. Make progress mutually exclusive and denominators explicit.
- Use a Zod schema and inferred types for the dashboard payload. Include signed-in display context, current and upcoming teams, their permitted personal ballot progress and recent results. Treat date values as ISO strings.
- Export only stable boundary contracts that frontend and API consume. Colocate later per-domain contract modules without adding them to this file.

## Explicit non-scope

- Computing eligible standings from submissions → spec 04.

## Reuse first

- Review `ARCHITECTURE.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] dashboard.test.ts accepts a valid dashboard with no presenter and rejects a malformed payload. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added the contracts workspace. Three schema tests passed, including empty stage and malformed progress/panel data. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
