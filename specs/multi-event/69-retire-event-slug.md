# Spec 69 — Retire COMPETITION_SLUG: bootstrap, importer and config

**Status:** Not started
**Depends on:** Spec 64, Spec 65, Spec 67, Spec 68
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/api/src/features/lifecycle/service.ts`, `../apps/api/src/features/lifecycle/lifecycle.test.ts`, `../apps/api/src/app/config.ts`, `../apps/api/src/app/host.test.ts`, `../apps/api/src/features/configuration/bootstrap.ts`, `../apps/api/src/features/configuration/workbook-import.ts`, `../apps/api/src/features/configuration/workbook-import-cli.ts`, `../apps/api/src/features/configuration/workbook-import.test.ts`, `../.env.example`, `../README.md`, `multi-event/inventory/69-retire-event-slug.md`
**Reuses:** `../apps/api/src/features/lifecycle/event-scope.ts` (spec 63), `../apps/api/src/features/events/service.ts` (spec 65), `../packages/contracts/src/rubric.ts`

## Goal

Nothing chooses the event from the environment any more, and the setup and import tools work on events by id.

## Scope

- **`lifecycle/service.ts`**: remove `currentCompetition` once no caller is left. `loadPresentation` keeps its `(db, slug)` signature (spec 63's routes call it with the current event's slug) but finds the event by slug itself; `nextCompetitionState`'s `SETUP_INCOMPLETE` message becomes "Add three judges, at least one active team and at least one criterion." (rule 6).
- **`app/config.ts`**: remove `COMPETITION_SLUG` (an unknown key in the environment is ignored, as today).
- **`bootstrap.ts`** (`db:init`): creates the organizer as today. If no event exists, also creates a first event "RIXON 26" with the official rubric through the spec 65 service, which makes it current; if events exist it leaves them alone and says so.
- **Workbook importer** (`workbook-import*.ts`): the CLI takes the target event id (`--event <id>`) instead of `COMPETITION_SLUG`; the event must be in Setup, as today.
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

- [ ] `grep -rn "currentCompetition\|COMPETITION_SLUG" apps packages --include=*.ts` prints nothing. [static]
- [ ] `npm test -- apps/api/src/features/lifecycle/lifecycle.test.ts` passes with the new `SETUP_INCOMPLETE` message. [unit]
- [ ] `npm test -- apps/api/src/features/configuration/workbook-import.test.ts` passes: the import targets the event given by id and refuses a judging event. [unit]
- [ ] `npm test -- apps/api/src/app/host.test.ts` passes with `COMPETITION_SLUG` gone from the config. [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
