# Spec 95 — Events list and Results

**Status:** Done
**Depends on:** Spec 91, Spec 92
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/events/events.tsx`, `../apps/web/src/features/events/events.css`, `../apps/web/src/features/events/events.test.tsx`, `../apps/web/src/features/results/results.tsx`, `../apps/web/src/features/results/results.css`, `../apps/web/src/features/results/results.test.tsx`, `../apps/web/src/features/results/results-csv.ts`, `judge-panels/inventory/95-events-and-results.md`
**Reuses:** `../apps/web/src/shared/ui/page-head.tsx`, `../packages/contracts/src/results.ts`

## Goal

Rules 5, 8 and 13 of spec 88 on Events and Results.

## Scope

- **Events:** `PageHead` with New event; each other-event row is one link target to the event; Make current stays its own button (does not open the row) with its reason.
- **Results:** table gains "Avg / judge" next to Total; per-judge totals for any panel size (scroll inside the table on small screens, names not "J1/J2/J3"); podium shows total and average; CSV gains the average column.

## Explicit non-scope

- Judge-side standings → spec 96.

## UX bar

Keep the current look exactly: same tokens, type, colours, radii (see `DESIGN-SYSTEM.md`). Change placement, grouping and copy only. Check at 1440×900, 1024×768 and 390×844 with screenshots saved under `output/judge-panels/<spec>/`, compare with the same page in `output/nav-redesign/86/`, and fix: misaligned actions, detached controls, repeated buttons, sideways scroll, touch targets under 44 px on phones. Put a findings table (finding, fix) in the Log.

## Steps

1. Make event rows one target; add the average to Results and CSV.
2. Update tests.
3. Screenshot and fix.

## Done when

- [x] `npm test -- apps/web/src/features/events/events.test.tsx` passes: clicking a row opens the event; Make current doesn't navigate. [unit]
- [x] `npm test -- apps/web/src/features/results/results.test.tsx` passes with a 7-judge result: average column, seven judge totals, CSV header includes the average. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 58 focused screen tests and 362 full-suite tests passed. Typecheck, lint and build passed. Verified Events, Criteria, three-judge and seven-judge Results, and team profiles at all three widths. Criteria and the organizer team profile also needed PageHead for consistent placement, and the Criteria maximum used the live count. Sixteen captures are in output/judge-panels/95/.

| Finding | Fix |
| --- | --- |
| Only the event name navigated to its event | Extended the link hit area across the row and kept Make current independent. Verified both hit targets at all three widths. |
| Results lacked the per-judge average and large panels crowded score details | Added the average to the podium, standings and CSV, kept the summary headers on one line, and verified the seven-judge table scrolls internally. |
| Criteria and team profile actions sat below the title on wider screens | Adopted PageHead and preserved profile type and metadata. Phone actions span the content width. |
| Criteria displayed a team maximum calculated from three judges | Used the event's current judge count. A seven-judge fixture verifies the result. |
