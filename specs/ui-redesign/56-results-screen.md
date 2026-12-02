# Spec 56 — Organizer Results screen

**Status:** Done
**Depends on:** Spec 44, Spec 46
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/results/route.tsx`, `../apps/web/src/features/results/results.tsx`, `../apps/web/src/features/results/results.css`, `../apps/web/src/features/results/results-csv.ts`, `../apps/web/src/features/results/results.test.tsx`, `ui-redesign/inventory/56-results-screen.md`
**Reuses:** `../packages/contracts/src/results.ts`, `../apps/web/src/features/presentation/organizer-frame.tsx`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

Give the organizer the final results to announce, export and print.

## Scope

- A new feature at `/organizer/results` inside `OrganizerFrame`.
- **Before close**: when the endpoint answers 409, show the empty state "Results appear when judging closes" with a link to the control room.
- **After close**: the title "Final results", the line "All N ballots counted. Ties share a rank.", "Print" (secondary) and "Export CSV" (primary). A podium of three cards, with first place on ink, showing the place, team, project and total out of the maximum. Then the full standings table: rank, team and pitch, one column per judge, total and percentage. Tied ranks are labelled.
- **CSV**: one row per team with rank, pitch, team, project, each judge's total, total and percentage. Quote it safely and name the file after the event.
- **Print**: a print stylesheet that hides the bar and buttons and keeps the table on white.

## Explicit non-scope

- The endpoint → spec 46.
- The Results tab in the bar → spec 47.

## Reuse first

- Use the shared request client and the results contract.

## Steps

1. Add the route, query, empty state, podium and table.
2. Add the CSV builder and print styles.
3. Write the tests.

## Done when

- [x] `npm test -- apps/web/src/features/results/results.test.tsx` passes. It checks the 409 empty state, the podium order, tied labels, and that the CSV builder escapes commas and quotes and matches the table rows. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Four focused tests passed. Completed and waiting Results were checked at all three sizes. The live CSV contained 20 fixture teams and print retained the standings on white. The Results contract supplies no close timestamp. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
