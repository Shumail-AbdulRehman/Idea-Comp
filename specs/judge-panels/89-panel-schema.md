# Spec 89 — Panel schema: up to 20 judges

**Status:** Not started
**Depends on:** Spec 88
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/api/prisma/schema.prisma`, `../apps/api/prisma/migrations/20261206000000_judge_panels/migration.sql`, `judge-panels/inventory/89-panel-schema.md`
**Reuses:** `../apps/api/prisma/migrations/20261202000000_initial/migration.sql`

## Goal

The database accepts judge places 1–20 per event.

## Scope

- New migration replacing the check constraint `JudgeAssignment_seat_range` (`seat BETWEEN 1 AND 3`) with `BETWEEN 1 AND 20`. Keep the unique `(competitionId, seat)`. Additive and safe for existing data (all live seats are 1–3).
- Schema comment/doc for the new range if the schema carries one.

## Explicit non-scope

- Choosing seats and API rules → spec 91.

## Steps

1. Write the migration and a range test.
2. Run the unit suite.

## Done when

- [ ] `npx prisma migrate deploy` on a fresh `pitchrank_test` applies cleanly, and a `JudgeAssignment` insert with seat 20 succeeds while seat 21 fails (unit test in `apps/api/src/features/configuration/configuration.test.ts` or a migration test). [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
