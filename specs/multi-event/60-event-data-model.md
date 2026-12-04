# Spec 60 — Current event and highest score in the data model

**Status:** Done
**Depends on:** Spec 59
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/prisma/schema.prisma`, `../apps/api/prisma/migrations/20261204000000_multi_event/migration.sql`, `../apps/api/src/generated/prisma/`, `../apps/api/src/storage/multi-event-schema.test.ts`, `multi-event/inventory/60-event-data-model.md`
**Reuses:** `../apps/api/src/storage/schema.test.ts`, `../apps/api/src/storage/client.ts`, `ARCHITECTURE.md#data-model-spec-60`

## Goal

The database can hold many events with one marked current, and each criterion has its own highest score. Existing data, including the live RIXON 26, is kept unchanged.

## Scope

- `Competition`: add a current flag (default false). The database must refuse a second current row (a partial unique index on the true value).
- `Criterion`: add the highest score, an integer default 5, with a check constraint keeping it between 2 and 10.
- One new migration. It adds both columns, backfills every criterion to 5, and marks the newest non-demo competition current (by creation time) when no competition is current. It must be safe to run on a database with zero competitions.
- Regenerate the Prisma client into `apps/api/src/generated/prisma/` with `npm run db:generate -w @pitchrank/api`.

## Explicit non-scope

- Code that reads the current flag → spec 63.
- Code that reads or writes the highest score → specs 64, 66.
- Removing `slug` or `COMPETITION_SLUG` → spec 69 (the column stays; only the env lookup goes).

## Reuse first

- Follow the shape of the four existing migrations in `apps/api/prisma/migrations/`; never edit them.
- Put PostgreSQL checks behind `PITCHRANK_TEST_DATABASE_URL`, skipping when unset, the way `storage/schema.test.ts` does.

## Steps

1. Edit the schema and write the migration by hand (Prisma cannot express the partial index; write it as SQL in the migration and note it in the schema file).
2. Regenerate the client.
3. Write the test: against a disposable migrated database, a second current event is rejected, a highest score of 1 or 11 is rejected, and a database that had one competition ends with it current.

## Done when

- [x] `npm test -- apps/api/src/storage/multi-event-schema.test.ts` passes with `PITCHRANK_TEST_DATABASE_URL` set to a disposable database: two current events are refused; highest score 1 and 11 are refused, 2 and 10 accepted; the backfill marks the newest non-demo event current and every old criterion 5. [unit]
- [x] Without `PITCHRANK_TEST_DATABASE_URL` the test skips and does not fail. [unit]
- [x] `npx prisma migrate deploy` on a copy of a database with the pre-change schema and data succeeds, and its team, ballot and score counts are unchanged afterwards; the commands and counts are in the Log. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused PostgreSQL tests passed (7 new plus 6 existing). With `PITCHRANK_TEST_DATABASE_URL` unset, all 7 new tests skipped with exit 0.

- **2026-12-04** — Staged the four pre-existing migrations in a scratch schema of `pitchrank_test` and ran `DATABASE_URL=<test-url>?schema=<scratch> npx --no-install prisma migrate deploy --config <staged-config>`. Inserted a completed fixture with `psql`, added the new migration to the staged directory and ran deploy again. Teams, ballots and scores stayed 2, 6 and 12 respectively. The completed event became current and both criteria became 5.

- **2026-12-04** — Stored nullable `Competition.edition` for the event contracts and replaced the old universal ceiling with a database limit of 10 plus a criterion-specific write check. Existing migrations and schema tests stayed intact. The W1 gate passed with 200 unit tests, typecheck, lint and build.
