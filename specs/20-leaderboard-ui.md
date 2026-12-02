# Spec 20 — Live leaderboard and filters

**Status:** Done
**Depends on:** Spec 05, Spec 13, Spec 15, Spec 16
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/leaderboard/`, `specs/inventory/20-leaderboard-ui.md`
**Reuses:** `design/v3/leaderboard.css`, `design/v3/preview.js`, `apps/web/src/shared/live/`, `DESIGN-SYSTEM.md#accessibility-and-leaderboard-conventions`

## Goal

Build the approved standings page with clear tie groups and compact mobile score details.

## Scope

- Render ballot counts, submitted progress, comparison bars and tied placements from server DTOs. RIXON 26 is scored out of 150 across all three judges. Preserve the distinction between eligible rankings and awaiting submissions.
- Keep search, rankings and awaiting counts together with the table. Provide result feedback, reset and empty states. Show mobile scores through a labeled disclosure without horizontal scrolling.
- Refresh on permitted Socket.IO hints and reconnect. Display allowed score data only and mark standings provisional until close.

## Explicit non-scope

- Actual multi-user live flow → spec 24.

## Reuse first

- Review `design/v3/leaderboard.css`, `design/v3/preview.js`, `apps/web/src/shared/live/`, `DESIGN-SYSTEM.md#accessibility-and-leaderboard-conventions` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] leaderboard/leaderboard.test.tsx checks consistent tied labels, input and category filtering, and mobile disclosure showing only permitted values. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented the Stage Desk leaderboard, tied placement groups, ballot completion, filters and mobile score breakdown. Covered 150-point denominator, hidden peer marks and live rank changes in tests.
