# Spec 84 — Control room, Teams, Judges and Results: UX pass

**Status:** Not started
**Depends on:** Spec 82
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/presentation.tsx`, `../apps/web/src/features/presentation/presentation.css`, `../apps/web/src/features/presentation/presentation.test.tsx`, `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/organizer-setup/setup.css`, `../apps/web/src/features/organizer-setup/setup.test.tsx`, `../apps/web/src/features/results/results.tsx`, `../apps/web/src/features/results/results.css`, `../apps/web/src/features/results/results.test.tsx`, `nav-redesign/inventory/84-event-pages-ux.md`
**Reuses:** `../design/r2/v3/index.html`, `../design/r3/v3/index.html`, `../apps/web/src/shared/ui/shell.tsx` (spec 82), `DESIGN-SYSTEM.md#event-header`

## Goal

The four per-event screens fit the new navigation, make clear they belong to one event, and read as a polished product.

## Scope

- **Judges** (spec 81 rule 4): head "Judges for <event>" with "Each event has its own judges. Judge IDs from other events don't work here."; empty state "No judges yet" with Add judge; the three seats stay.
- **Teams**: title "Teams"; keep live add/edit/deactivate/delete and the two delete dialogs; empty state with Add team.
- **Control room**: title area no longer repeats the event; keep stage, judges, matrix and close/reopen.
- **Results**: drop the in-page past-event tabs (the header has them); keep podium, table, CSV, print and phone cards.

## UX bar (both screen specs)

Run the impeccable critique on each screen at 1440×900, 1024×768 and 390×844 and fix what it finds. At minimum:

- One clear page title per page; no duplicate event name now that the header shows it (page titles become "Teams", "Judges", "Criteria", "Results", "Control room").
- One primary action per view, placed where the eye ends; destructive actions only in their confirmation dialog.
- Empty states say what to do next with one button (no teams yet → Add team; no judges → Add judge; no criteria → Add criterion).
- Every disabled action shows its reason next to it.
- Consistent spacing rhythm and type scale from DESIGN-SYSTEM.md; tabular figures for counts and scores.
- No page-level sideways scroll at 390 px; touch targets at least 44 px on phones.
- Write the findings and fixes as a table in the spec Log (finding, priority, fix).

## Explicit non-scope

- Events and Criteria → spec 83. The shell → spec 82. Judge-side screens → unchanged.

## Reuse first

- Keep existing behaviour and API calls; change layout, copy and states only.

## Steps

1. Critique the four screens at the three sizes, including a Setup event, a judging event and a completed past event; fix; re-screenshot to `output/nav-redesign/84/`.
2. Update tests for changed text.

## Done when

- [ ] `npm test -- apps/web/src/features/organizer-setup/setup.test.tsx` passes, including: the Judges heading names the event and shows the per-event line; an event with no judges shows "No judges yet" with Add judge. [unit]
- [ ] `npm test -- apps/web/src/features/results/results.test.tsx` passes with no in-page past-event tabs rendered. [unit]
- [ ] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes. [unit]
- [ ] The Log holds the findings table and the screenshots exist for the four screens at the three sizes. [static]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
