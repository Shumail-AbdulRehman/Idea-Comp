# Spec 15 — Judge desk

**Status:** Done
**Depends on:** Spec 06, Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/dashboard/dashboard.tsx`, `../apps/web/src/features/dashboard/dashboard.css`, `../apps/web/src/features/dashboard/dashboard.test.tsx`, `../apps/web/src/features/dashboard/dashboard.fixture.ts`, `../apps/web/src/features/dashboard/run-of-show.tsx`, `../apps/web/src/features/dashboard-live/route.tsx`, `../apps/web/src/features/dashboard-live/dashboard-live.test.tsx`, `ux-overhaul/inventory/15-judge-desk.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#stage-panel`, `../apps/web/src/shared/ui/run-of-show.tsx`, `../apps/web/src/shared/ui/page-state.tsx`

## Goal

The judge's first screen as approved (prototype `#/j/desk`): what is on stage, the one thing to do, and what they still owe (decision 3).

## Scope

- **Stage panel:** pitch number + team, status row ("On stage now", project, "Pitch N of M"); side: red **Score <team>** (or "View your ballot" when already submitted, with the score), **Read the team brief**. Nobody on stage: "Waiting for the next pitch" and **Browse teams**.
- **Owed strip** (kept warning, restyled): "You still owe N ballots" with one link per owed team ("09 Kiln →" to its scorecard). Hidden when nothing is owed.
- **Run of show** (spec 06, judge mode): scored with my score, owed, on stage, upcoming, inactive; summary "N of M scored by you".
- Two equal panels: **Up next** (next three teams with Brief links, "All teams →") and **Your latest ballots** (last three submitted, "Submitted · final", score "/ max", "All scored →" to Teams filtered to Scored).
- Switch to the shared run-of-show component and delete `dashboard/run-of-show.tsx`. Route uses `PageState` with the `desk` skeleton; offline note when reconnecting ("scores you enter stay on this device").

## Explicit non-scope

- Teams list → spec 16. Scorecard → spec 18.

## Reuse first

- `dashboardQuery`, the existing owed computation; `Button`, `Panel`.

## Steps

1. Rebuild the desk; move to the shared strip; delete the old file.
2. Tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/dashboard/dashboard.test.tsx` passes: Score links to the on-stage team; owed strip lists owed teams with links and hides at zero; latest ballots show scores; nobody on stage shows Browse teams. [unit]
- [x] `npm test -- apps/web/src/features/dashboard-live/dashboard-live.test.tsx` passes: no skeleton on refetch; skeleton key `desk` on first load. [unit]
- [x] `dashboard/run-of-show.tsx` no longer exists and nothing imports it. [static]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Desk 6/6 and dashboard route 4/4. Full suite 379/379, typecheck, lint and build passed. The old strip has been removed.

| Finding | Fix |
| --- | --- |
| The owed warning needed to stay visible directly under the stage. | Kept each owed link in a compact amber strip and verified it wraps at 390px. |
| Initial load and refresh were separate shell paths. | The same JudgeFrame stays mounted. The route test proves the desk skeleton appears only on the slow first read. |
| The prototype has scores for older ballots and inactive pitches. | The existing Judge API returns active pitches and the latest three scores. The strip uses those scores where available and shows a scored state for older ballots. |
| Live and gallery desktop, tablet and phone layouts were compared. | The stage stacks and recent ballot and next-pitch panels fit without horizontal page overflow at all three sizes. |
