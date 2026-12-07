# Spec 19 — Judge leaderboard

**Status:** Not started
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

- [ ] `npm test -- apps/web/src/features/leaderboard/leaderboard.test.tsx` passes: ranked rows show totals; waiting rows show counts and Score only when owed; hidden scores stay hidden; "Final" after close. [unit]
- [ ] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
