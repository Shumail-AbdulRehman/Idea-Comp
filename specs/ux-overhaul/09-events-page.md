# Spec 09 — Events page

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/events/events.tsx`, `../apps/web/src/features/events/events.css`, `../apps/web/src/features/events/events.test.tsx`, `../apps/web/src/features/events/route.tsx`, `ux-overhaul/inventory/09-events-page.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#tables-and-rows`, `../apps/web/src/shared/ui/page-state.tsx`, `../apps/web/src/shared/ui/dialog.tsx`

## Goal

The Events page as approved (prototype `#/events`): current event card on top, then a plain table of all events; New event in a dialog.

## Scope

- Page head "Events", help "Judges can only sign in to the current event.", primary **New event**.
- **Current event card** (dark stage): Current event + stage badges, display name, edition and start time, stats (Teams "N active of M", Judges, Criteria, Ballots "N of M" from `submittedBallots`/`requiredBallots`), white **Open control room** (or "Open setup" when the current event is still in Setup). No card when there is no current event; show an empty note with New event instead.
- **All events table:** event (name, Current badge, edition · created/closed date), stage badge, teams (active), judges, outcome ("Winner X" / "N of M ballots" / "Needs judges" / "Ready to judge"), chevron; whole row links to the event root. **No Make current buttons or lock notes in rows** (moved to Setup, spec 10). Phone: stacked rows, chevron hidden.
- **New event dialog** (spec 03 `Dialog`): name, edition (optional), criteria "Copy from <event> (N criteria)" or "Start with no criteria"; on success go to the new event's Setup tab.
- Route uses `PageState` with the `events` skeleton.

## Explicit non-scope

- Make current and Start judging → spec 10.

## Reuse first

- `useEvents`, `useCreateEvent`, `eventPaths`; `PageHead`, `Panel`, `Badge`, `Button`.

## Steps

1. Rebuild the page and dialog; move the route to `PageState`.
2. Tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/events/events.test.tsx` passes: current card shows the four stats; rows link to the event root and contain no Make current button; outcome text per stage; New event dialog creates and navigates to Setup. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Focused 5/5 and full suite 379/379. Typecheck, lint and build passed. Compared three captures in output/ux-overhaul/09/ with the r5 gallery.

| Finding | Fix |
| --- | --- |
| The earlier list excluded the current event and gave setup rows a second action. | The table now includes all events and each row opens the event root. |
| Card and table widths needed distinct phone rules. | The card stacks, the four metrics use two columns, and phone rows retain the name and stage. All three captures fit without page overflow. |
| The mobile page-head action spans its row. | Kept the shared page-head behavior; shell and event controls remain reachable. |
