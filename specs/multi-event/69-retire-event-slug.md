# Spec 69 — Retire COMPETITION_SLUG: bootstrap, importer and config

**Status:** Done
**Depends on:** Spec 64, Spec 65, Spec 67, Spec 68
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/api/src/features/lifecycle/service.ts`, `../apps/api/src/features/lifecycle/lifecycle.test.ts`, `../apps/api/src/app/config.ts`, `../apps/api/src/app/host.test.ts`, `../apps/api/src/features/configuration/bootstrap.ts`, `../apps/api/src/features/configuration/workbook-import.ts`, `../apps/api/src/features/configuration/workbook-import-cli.ts`, `../apps/api/src/features/configuration/workbook-import.test.ts`, `../scripts/import-rixon-workbook.py`, `../.env.example`, `../README.md`, `multi-event/inventory/69-retire-event-slug.md`
**Reuses:** `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63), `../apps/api/src/features/events/service.ts` (spec 65), `../packages/contracts/src/rubric.ts`

## Goal

Nothing chooses the event from the environment any more, and the setup and import tools work on events by id.

## Scope

- **Lifecycle**: remove `currentCompetition` and have `loadPresentation` accept the event already resolved by spec 63. The lead updates the call sites and their test in spec 63's owned files. This leaves `event-scope.ts` as the lookup boundary required by spec 80. `nextCompetitionState`'s `SETUP_INCOMPLETE` message becomes "Add three judges, at least one active team and at least one criterion." (rule 6).
- **`app/config.ts`**: remove `COMPETITION_SLUG` (an unknown key in the environment is ignored, as today).
- **`bootstrap.ts`** (`db:init`): creates the organizer as today. If no event exists, also creates a first event "RIXON 26" with the official rubric through the spec 65 service, which makes it current; if events exist it leaves them alone and says so.
- **Workbook importer** (`workbook-import*.ts`, `scripts/import-rixon-workbook.py`): the CLI takes the target event id (`--event <id>`) instead of `COMPETITION_SLUG`. The Python entry point forwards the flag. The event must be in Setup, as today.
- **`.env.example`** and **`README.md`**: drop `COMPETITION_SLUG`; add a short "Events" section (create, make current, criteria, live team changes, past events) and the new importer flag.
- The live server's `backend.env` and its deployment are done by the operator, not by this spec (README Known gaps).

## Explicit non-scope

- The events API itself → spec 65.

## Reuse first

- Create the bootstrap event through the events service from spec 65; do not duplicate slug or criteria logic.

## Steps

1. Confirm with `grep -rn "currentCompetition\|COMPETITION_SLUG" apps packages` that only the files above still use them; if another file does, stop and log it.
2. Remove them, update bootstrap and the importer, then the docs.
3. Update `lifecycle.test.ts`, `host.test.ts` and `workbook-import.test.ts`.

## Done when

- [x] `grep -rn "currentCompetition\|COMPETITION_SLUG" apps packages --include=*.ts` prints nothing. [static]
- [x] `npm test -- apps/api/src/features/lifecycle/lifecycle.test.ts` passes with the new `SETUP_INCOMPLETE` message. [unit]
- [x] `npm test -- apps/api/src/features/configuration/workbook-import.test.ts` passes: the import targets the event given by id and refuses a judging event. [unit]
- [x] `npm test -- apps/api/src/app/host.test.ts` passes with `COMPETITION_SLUG` gone from the config. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Added the existing Python import entry point to the owned files. Forwarding `--event` keeps the documented import command working. Passing the resolved event to presentation satisfies spec 80's lookup check by eliminating the second slug lookup. The lifecycle call sites and test stay owned by spec 63.

- **2026-12-05** — Started in W4 after the W3 gate.
- **2026-12-05** — Focused runs passed 15 tests across lifecycle (3), workbook (8) and host (4). The resolved event call-site suite also passed 14 tests. The TypeScript scan found no legacy selector in apps or packages. The Python wrapper smoke check verified `--event <id> --apply` forwarding. Disposable PostgreSQL bootstrap verified the first RIXON 26 event was current with ten five-point criteria and one audit row, then preserved the same event when adding another organizer. The temporary fixtures were removed and the append-only audit trigger was verified enabled.

- **2026-12-05** — The W4 gate passed with 332 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
