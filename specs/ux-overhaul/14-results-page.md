# Spec 14 — Results: standings so far and final

**Status:** Done
**Depends on:** Spec 02, Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/results/results.tsx`, `../apps/web/src/features/results/results.css`, `../apps/web/src/features/results/results.test.tsx`, `../apps/web/src/features/results/route.tsx`, `ux-overhaul/inventory/14-results-page.md`
**Reuses:** `../design/r5/v3/index.html`, `../packages/contracts/src/results.ts`, `../apps/web/src/features/results/results-csv.ts`, `../apps/web/src/shared/ui/page-state.tsx`

## Goal

Decision 8 (prototype `#/e/rixon27/results` and `#/e/rixon26/results`): while judging, "Standings so far" with ranked and waiting teams; after closing, "Final results" as today in the new layout.

## Scope

- **Judging:** head "Standings so far", help "A team is ranked once all N judges have submitted for it. Final results appear when you close judging."; warn note "Not final. R teams ranked, W waiting for ballots, P still to pitch."; podium (top three by rank, "tied" when shared) with total "/ max" and "X average per judge"; Ranked teams table (rank dot, team + pitch, per-judge totals with initials headers, total, avg); **Waiting for ballots** panel (pitch chip, team, project, progress, "N to go"). No Print / Export while not final.
- **Completed:** head "Final results", help "All N ballots counted. Ranked by total score; ties share a rank.", Print and Export CSV; podium and Full standings. Phones: per-judge columns hidden, rank/team/total kept.
- Setup event has no Results tab (spec 08); a direct URL shows a short "Results appear once judging starts" note.
- Route uses `PageState` with the `results` skeleton; refetches every 4 s while judging.

## Explicit non-scope

- Judge leaderboard → spec 19.

## Reuse first

- `resultsSchema` (spec 02) fields `final` and `waiting`; `results-csv.ts` unchanged.

## Steps

1. Rebuild both states.
2. Tests. Visual check per AGENT-GUIDE rule 7 for both states; findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/results/results.test.tsx` passes: Judging payload → "Standings so far", waiting panel with counts, no Export; Completed → Final results with Export CSV; tied ranks show "tied"; per-judge headers use initials with full names accessible. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Focused 8/8 and full suite 378/378. Typecheck, lint and build passed. Provisional and final captures at all three viewports are in output/ux-overhaul/14/.

| Finding | Fix |
| --- | --- |
| A live judging response previously used the final screen and offered export. | Live standings now have a provisional note and ballot counts. Print and CSV export are available only for final results. |
| Wide judge panels competed with the score on phones. | Phone rows keep rank, team and total. Wider screens retain the per-judge columns with initials and accessible full names. Six captures showed no page overflow. |
| A closed current event now redirects to Results. | Results retains the existing Reopen judging action for that event. Past events remain read only. |
