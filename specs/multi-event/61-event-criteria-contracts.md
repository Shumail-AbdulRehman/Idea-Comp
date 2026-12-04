# Spec 61 — Event and criteria contracts

**Status:** Done
**Depends on:** Spec 59
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../packages/contracts/src/events.ts`, `../packages/contracts/src/events.test.ts`, `../packages/contracts/src/criteria.ts`, `../packages/contracts/src/criteria.test.ts`, `multi-event/inventory/61-event-criteria-contracts.md`
**Reuses:** `../packages/contracts/src/dashboard.ts`, `../packages/contracts/src/configuration.ts`, `../packages/contracts/src/results.ts`

## Goal

Shared Zod schemas for the events list, creating an event, and editing criteria, so the API (specs 65, 66) and the screens (specs 71–73) agree.

## Scope

**`events.ts`**
- Event summary: id, name, edition (nullable), status (reuse `competitionStatusSchema`), current flag, created, started and completed times (nullable ISO strings), team count and active team count, judge count, active criterion count, submitted ballots and required ballots, and the winner's team name (nullable; set only for completed events).
- Events list: the summaries, current event first, then the rest newest first.
- Create input: name (1–120 characters, trimmed), edition (optional, up to 120), and criteria source — either "copy from event id" or "none". Strict.

**`criteria.ts`**
- Criterion record: id, name, description (nullable), display order, highest score.
- Highest score: integer 2–10. Export the bounds as named constants.
- Inputs: add (name 1–160, description up to 400, highest score), edit (any of name, description, highest score; at least one), reorder (the full list of criterion ids, no duplicates).
- Criteria view: event id, status, the list in order, the sum of highest scores per judge, and an `editable` mode: `full` (Setup), `wording` (Judging), `none` (Completed). Export a pure function from status to mode.

## Explicit non-scope

- Ballot points and ranking maxima → spec 62.
- Endpoints → specs 65, 66.

## Reuse first

- Reuse `competitionStatusSchema` from `dashboard.ts`. Follow the trim/length style of `configuration.ts`.

## Steps

1. Write both modules and their tests.
2. Import them as `@pitchrank/contracts/events` and `@pitchrank/contracts/criteria`; the package's `./*` export already covers new files, so `package.json` needs no change.

## Done when

- [x] `npm test -- packages/contracts/src/events.test.ts` passes: create input rejects an empty name and unknown keys; a summary with a winner but status SETUP is rejected; a valid list parses. [unit]
- [x] `npm test -- packages/contracts/src/criteria.test.ts` passes: highest score 1 and 11 rejected; an edit with no fields rejected; a reorder with a duplicate id rejected; status → mode maps SETUP→full, JUDGING→wording, COMPLETED→none. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused event tests passed (8) and criteria tests passed (7). The optional `highestCriterionPoints` supports actual score ranges in the Events copy selector and keeps legacy summary payloads valid. The W1 gate passed with 200 unit tests, typecheck, lint and build.
