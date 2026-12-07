# Spec 13 — Criteria page

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/criteria/criteria.tsx`, `../apps/web/src/features/criteria/criteria.css`, `../apps/web/src/features/criteria/criteria.test.tsx`, `../apps/web/src/features/criteria/route.tsx`, `ux-overhaul/inventory/13-criteria-page.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#states`, `../apps/web/src/shared/ui/drawer.tsx`, `../apps/web/src/shared/ui/page-state.tsx`

## Goal

Criteria as approved (prototype `#/e/rixon27/criteria`): one lock note instead of per-row states, a clear scale per criterion.

## Scope

- Head "Criteria", help "N criteria. Each judge gives up to P points per team." (P from the sum of highest scores), **Add criterion** in Setup only.
- Note at the top: Judging → "Judging is open. You can fix names and descriptions. Order and scale are locked until judging closes."; Completed → "Read only. This event is closed."
- Rows: big grey number, name + description, scale chips 1…highest score (2–10), action: Setup "Edit" (drawer with name, description, highest score, order controls, delete), Judging "Edit wording" (drawer with name and description only), Completed none. Keep today's reorder behaviour in Setup.
- Empty Setup state: "No criteria yet" with Add criterion.
- Route uses `PageState` with the `criteria` skeleton.

## Explicit non-scope

- Setup checklist's criteria step → spec 10.

## Reuse first

- Existing criteria API calls and rules; `Drawer`, `PageHead`.

## Steps

1. Rebuild list, note and drawer; keep the rules.
2. Tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/criteria/criteria.test.tsx` passes: Judging shows one lock note and "Edit wording" opens a drawer without scale or order; Setup edit can change the highest score; a criterion with highest score 7 shows seven scale chips; Completed has no actions. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Focused 9/9 and full suite 378/378. Typecheck, lint and build passed. Compared the three captures in output/ux-overhaul/13/ with the approved gallery.

| Finding | Fix |
| --- | --- |
| Live edit constraints were spread between the page header and a badge. | One lock note explains the state. Wording drawers contain only the name and description. |
| A range label obscured the number of available scores. | Rows show one chip per score and wrap the chips under the criterion on small screens. All three captures fit the page width. |
