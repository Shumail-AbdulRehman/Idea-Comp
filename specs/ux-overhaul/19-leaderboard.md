# Spec 19 — Judge leaderboard

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/leaderboard/leaderboard.tsx`, `../apps/web/src/features/leaderboard/leaderboard.css`, `../apps/web/src/features/leaderboard/leaderboard.test.tsx`, `../apps/web/src/features/leaderboard/route.tsx`, `ux-overhaul/inventory/19-leaderboard.md`
**Reuses:** `../design/r5/v3/index.html`, `../packages/contracts/src/standings.ts`, `../apps/web/src/shared/ui/page-state.tsx`

## Goal

Prototype `#/j/board`: ranked teams and teams still waiting, with the existing visibility rules.

## Scope

- Head "Leaderboard" (or "Final" after close, as today), help "Teams appear once every judge has submitted for them. Not final until judging closes."
- Ranked rows: rank dot (top three ink), team + pitch, bar on a common full scale, total "/ max".
- **Waiting for ballots** panel: pitch chip, team, "N of M ballots in", Score button when this judge still owes it, "You scored" otherwise.
- Keep hidden/pending score rules from `rankStandings` (a judge never sees others' scores for a team they have not scored).
- Route uses `PageState` with the `board` skeleton.

## Explicit non-scope

- Organizer standings → spec 14.

## Reuse first

- Standings query and contract unchanged.

## Steps

1. Rebuild; tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/leaderboard/leaderboard.test.tsx` passes: ranked rows show totals; waiting rows show counts and Score only when owed; hidden scores stay hidden; "Final" after close. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Focused 8/8 and full suite 380/380. Typecheck, lint and build passed. Three viewport captures saved under output/ux-overhaul/19/.

| Finding | Fix |
| --- | --- |
| Per-judge breakdowns and filters increased the size of the ranked view. | A rank, team, common-scale bar and total now form each row. No hidden or pending score is rendered. |
| Waiting actions need to distinguish an owed ballot from upcoming work. | Only earlier pitches get a Score action for the judge who owes one. Other waiting rows show ballot counts and the current judge’s status when available. |
| Ranking bars needed room on the phone. | Bars move below the total and team, preserving the scale without page overflow at any captured width. |
