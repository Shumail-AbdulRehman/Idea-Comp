# Spec 16 — Judge teams list

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/teams/teams.tsx`, `../apps/web/src/features/teams/teams.css`, `../apps/web/src/features/teams/teams.test.tsx`, `../apps/web/src/features/teams/route.tsx`, `ux-overhaul/inventory/16-judge-teams.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#tables-and-rows`, `../apps/web/src/shared/ui/page-state.tsx`

## Goal

Prototype `#/j/teams`: every team in pitch order with the single action that fits it.

## Scope

- Head "Teams", help "N teams in pitch order. Scored ballots are final."
- Segmented **To score / Scored / All** with counts (default All; `?filter=scored` keeps working), search.
- Rows: pitch chip, team + project (links to brief), status (On stage badge · my score "/ max" · Owed badge · "Not pitched yet"), action: on stage → red Score; owed → Score; scored → View ballot; not pitched → Brief. On-stage row tinted.
- Route uses `PageState` with `jteams` (list) and keeps the brief route wired to spec 17's component with the `brief` skeleton.

## Explicit non-scope

- Brief content → spec 17.

## Reuse first

- Existing teams query and the owed rule in `teams.tsx`.

## Steps

1. Rebuild; keep the filter URL.
2. Tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/teams/teams.test.tsx` passes: each status renders the right action; To score excludes scored teams; `?filter=scored` preselects Scored. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Focused 4/4 and full suite 379/379. Typecheck, lint and build passed. Recaptured all three viewports after adjusting action width.

| Finding | Fix |
| --- | --- |
| The scored action name wrapped into two lines on the desktop. | Gave the row action room to fit while keeping a 44px minimum target. |
| The roster needs a useful mobile order for status and actions. | The compact row keeps pitch and team together, places status under the team and keeps the action beside them. All three captures fit without sideways page overflow. |
| The roster query includes ballot status without points. | Recent scores are reused from the dashboard. Older scores load from the individual ballot endpoint as the rows enter view. |
