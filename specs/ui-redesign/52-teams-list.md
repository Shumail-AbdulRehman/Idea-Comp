# Spec 52 — Teams list and the Scored filter

**Status:** Done
**Depends on:** Spec 44
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/teams/teams.tsx`, `../apps/web/src/features/teams/teams.css`, `../apps/web/src/features/teams/teams.test.tsx`, `../apps/web/src/features/teams/route.tsx`, `ui-redesign/inventory/52-teams-list.md`
**Reuses:** `../packages/contracts/src/teams.ts`, `../apps/web/src/shared/ui/segmented.tsx`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

One Teams list for judges, with filters that replace the separate "My evaluations" page.

## Scope

- Show a table or list in pitch order: pitch number, team and project, and status ("Scored" ok badge, "Owed" warn badge for teams that have pitched, "On stage" live badge, or "Not pitched yet"), plus an action ("Score", "View ballot" or "Brief").
- A Segmented control with All, Scored and To score. It reads and writes `?filter=`, so the filter survives reload and links can point at it.
- Search by name or pitch number. The empty result reads "No teams match" with a clear-search action.
- `/judge/evaluations` redirects to `/judge/teams?filter=scored`.
- On phones, rows become stacked cards with the action on the right.

## Explicit non-scope

- The team brief page → spec 53.
- The tab bar → spec 47.

## Reuse first

- Use the existing teams query and its refresh.

## Steps

1. Rebuild the list with the filters and search.
2. Replace the evaluations route with the redirect.
3. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/teams/teams.test.tsx` passes. It checks that each filter reduces the rows and syncs `?filter=`, the status badges, the empty search state, and the evaluations redirect. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Four focused tests passed. All and Scored were checked at all three sizes. The phone keeps the heading visible and uses 48 px targets. The roster API supplies ballot state, and owed uses the live presenter. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
