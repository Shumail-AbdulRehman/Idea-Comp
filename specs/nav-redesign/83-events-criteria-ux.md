# Spec 83 — Events and Criteria screens: UX pass

**Status:** Not started
**Depends on:** Spec 82
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/events/events.tsx`, `../apps/web/src/features/events/events.css`, `../apps/web/src/features/events/events.test.tsx`, `../apps/web/src/features/criteria/criteria.tsx`, `../apps/web/src/features/criteria/criteria.css`, `../apps/web/src/features/criteria/criteria.test.tsx`, `nav-redesign/inventory/83-events-criteria-ux.md`
**Reuses:** `../design/r3/v3/index.html`, `../apps/web/src/shared/ui/shell.tsx` (spec 82), `DESIGN-SYSTEM.md#event-header`

## Goal

The Events and Criteria screens fit the new navigation and read as a polished product.

## Scope

- **Events**: the page is the organizer's home. Current event panel first, with "Open control room"; other events as rows that open the event (the whole row name is a link to the event). Make the Setup/Completed difference obvious. New event dialog unchanged in behaviour.
- **Criteria**: title "Criteria" (the event name is in the header); keep the three modes; empty state with Add criterion.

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

- Teams, Judges, Control room, Results → spec 84.
- The shell → spec 82.

## Reuse first

- Keep the existing behaviour and API calls; change layout, copy and states only.

## Steps

1. Critique both screens at the three sizes; fix; re-screenshot to `output/nav-redesign/83/`.
2. Update tests for changed text and links.

## Done when

- [ ] `npm test -- apps/web/src/features/events/events.test.tsx` passes, including: each non-current event's name links to its event page. [unit]
- [ ] `npm test -- apps/web/src/features/criteria/criteria.test.tsx` passes, including: the page title is "Criteria" and an event with no criteria shows the empty state with Add criterion. [unit]
- [ ] The Log holds the findings table and the screenshots exist for both screens at the three sizes. [static]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
