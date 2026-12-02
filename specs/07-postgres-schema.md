# Spec 07 — PostgreSQL data model and migrations

**Status:** Done
**Depends on:** Spec 03
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/api/prisma/`, `apps/api/prisma.config.ts`, `apps/api/src/storage/`, `specs/inventory/07-postgres-schema.md`
**Reuses:** `ARCHITECTURE.md`, `packages/contracts/src/dashboard.ts`

## Goal

Encode event, assignment, ballot, scoring and audit identity in PostgreSQL.

## Scope

- Model users, revocable sessions, event, assignments, active teams, criteria ordering, ballot revision, scores and append-only organizer audit.
- Make one ballot per event, team and judge using database uniqueness. Use same-event composite foreign keys and explicit SQL checks for integer scores in range.
- Provide Prisma client lifecycle and verify a real migration on a disposable local database. Supply rollback-safe transaction entry points for mutations.

## Explicit non-scope

- Login and ballot business rules → spec 08 and spec 11.

## Reuse first

- Review `ARCHITECTURE.md`, `packages/contracts/src/dashboard.ts` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] storage/schema.test.ts tests constraint intent and transactional adapter boundaries [requires: PostgreSQL] for migration check. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Validated the Prisma schema and applied its initial migration to an isolated PostgreSQL 16 database. Five direct database tests passed. Verified duplicate ballot, score range, cross-event references and audit immutability. Node/Prisma generated builds passed. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
