# Spec 11 — Control room

**Status:** Done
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

- [x] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes: Bring next sends `next`; Clear stage is in the ⋯ menu and sends a null select; Who to chase lists only judges with owed ballots and names the teams; Close judging disabled with the count until all ballots are in, then confirms and sends `close`; Missing only filters rows; 20-judge matrix renders 20 columns. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Focused 12/12 and full suite 380/380. Typecheck, lint and build passed. Reopen still needs a reachable control on the current event’s Results page after spec 10 redirects closed event roots; that page is owned by 14.

| Finding | Fix |
| --- | --- |
| The old console separated the stage controls from the pitch sequence. | The stage panel now leads directly into the shared run of show. Clear stage sits in the more-actions menu. |
| Judges' debts previously showed pitch numbers on hover. | Who to chase shows judge names and named teams in the panel. The roster supplies paused sign-ins without changing ballot counts. |
| A 20-judge matrix is wider than the phone. | The Team column stays pinned inside the matrix scroll region. Three captures each for 1, 8 and 20 judges showed no sideways page overflow. The browser varied the presentation response over the disposable event fixture. |

- **2026-12-08** — Spec 14 restored the reachable Reopen judging action on the current event’s Final results page, using the existing lifecycle endpoint. Its route test covers the confirmation and return to the event root.
