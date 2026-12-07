# Spec 11 — Control room

**Status:** Not started
**Depends on:** Spec 06, Spec 08
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/presentation.tsx`, `../apps/web/src/features/presentation/presentation.css`, `../apps/web/src/features/presentation/presentation.test.tsx`, `ux-overhaul/inventory/11-control-room.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#stage-panel`, `../apps/web/src/shared/ui/run-of-show.tsx`, `../apps/web/src/shared/ui/menu.tsx`, `../apps/web/src/shared/ui/dialog.tsx`

## Goal

Decision 7: the live Control room as approved (prototype `#/e/rixon27/control`), for panels of 1–20 judges.

## Scope

- **Stage panel:** pitch number + team name (display), status row ("On stage" pill with pulsing dot, project, "Pitch N of M"); side: "Up next", next team chip + name, red **Bring <next> on stage**, Previous, Jump to… (dialog with search listing teams and their ballot counts), ⋯ menu with **Clear stage** ("Nobody on stage, e.g. during a break"). No one on stage: name area says so, primary becomes "Bring <first> on stage". Last pitch: no next. Stage name and next team use the stage-swap motion on change.
- **Run of show** (spec 06, organizer mode): complete / partial with fraction / on stage / upcoming / inactive; blocks link to Teams.
- **Who to chase:** judges with owed ballots (invariant 7) sorted by count, each with initials, name, "Sign-in paused" if paused, "N of M in", chips "09 Kiln" per owed team, count; then one line with the up-to-date judges' initials. Panel badge "N owed". Nobody owing → one line "Every judge is up to date".
- **Ballots:** big "N of M" tally, bar (submitted ink, owed amber), rows Submitted / Owed for pitched teams / Teams still to pitch; **Close judging · N ballots to go** disabled with "It unlocks when all M ballots are in"; enabled → confirm dialog ("Closing locks every score and publishes final results") → lifecycle `close`. Keep Reopen where today's rules allow it.
- **Ballot matrix:** sticky team column, judge initials columns (full name in `title` and accessible name), submitted / owed / not-yet cells, "In N/M" column, on-stage row tint, Segmented **All teams / Missing only N**; inactive teams hidden with a note.
- Offline note when freshness is reconnecting (DESIGN-SYSTEM States): stage controls disabled until it reconnects.
- Remove the Setup-state branch (Start judging now lives in spec 10).

## Explicit non-scope

- Route and request wiring → spec 10 (owns `route.tsx`). Teams page → spec 12.

## Reuse first

- Existing presenter/lifecycle `send` callback from the route; `Segmented`, `Panel`, `Badge`; the run-of-show component.

## Steps

1. Rebuild the page in sections; keep `PresentationPage`'s props contract with the route.
2. Tests. Visual check per AGENT-GUIDE rule 7 with 1, 8 and 20 judges; findings table in the Log.

## Done when

- [ ] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes: Bring next sends `next`; Clear stage is in the ⋯ menu and sends a null select; Who to chase lists only judges with owed ballots and names the teams; Close judging disabled with the count until all ballots are in, then confirms and sends `close`; Missing only filters rows; 20-judge matrix renders 20 columns. [unit]
- [ ] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
