# Spec 51 — Leaderboard

**Status:** Done
**Depends on:** Spec 49
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/leaderboard/leaderboard.tsx`, `../apps/web/src/features/leaderboard/leaderboard.css`, `../apps/web/src/features/leaderboard/leaderboard.test.tsx`, `../apps/web/src/features/leaderboard/route.tsx`, `ui-redesign/inventory/51-leaderboard.md`
**Reuses:** `../packages/contracts/src/standings.ts`, `../apps/web/src/features/dashboard-live/dashboard-query.ts`, `../apps/web/src/shared/ui/segmented.tsx`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

Show provisional standings that are honest about what is missing. Every bar shares one scale, ties are labelled, and every unranked team says why.

## Scope

- **Header**: the title, the line "Provisional. A team is ranked once all three judges have submitted.", and a ballot meter ("N of M ballots in").
- **Filters**: a Segmented control with All, Ranked and Awaiting (with counts) that actually filters the list, plus a search by team name or pitch number.
- **Ranked list**: rank (with "tied" under shared ranks), team and pitch with the project, a bar on a common 0 to maximum scale with the axis labelled under the list, per-judge points ("You", "J2", "J3") shown only where the standings mark them visible, and the total out of the maximum. Ranks 1–3 are bold.
- **Awaiting**: compact cards with the pitch, the team, three ballot dots and a reason: "Your ballot is missing" (amber link to the scorecard), "N of 3 in", "On stage now" (from the presenter in the dashboard query), or "Not pitched yet".
- Do not reorder or animate rows on refresh.

## Explicit non-scope

- The organizer's full results → spec 56.

## Reuse first

- Use the standings query and visibility rule unchanged. Read the presenter through `dashboard-query.ts`.

## Steps

1. Rebuild the header, filters, ranked list and awaiting cards.
2. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/leaderboard/leaderboard.test.tsx` passes. It checks tied labels on shared ranks, that bar widths share one scale, that hidden judge scores are never shown, each awaiting reason, and that the filters and search reduce the rows. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Five focused Leaderboard tests passed. Default and Awaiting views were captured and compared at 1440 × 900, 1024 × 768 and 390 × 844 without page overflow. Narrow layouts disclose authorized judge points through a keyboard-accessible control. With the stage clear, submitted ballots provide the only pitch-history evidence. The implementation is already in operator commit 4fd19f8. W4 verification and status records are ready for the operator. W4 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
