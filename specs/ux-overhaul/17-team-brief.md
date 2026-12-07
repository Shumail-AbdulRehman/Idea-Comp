# Spec 17 — Team brief

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/teams/profile.tsx`, `../apps/web/src/features/team-profile/team-profile.tsx`, `../apps/web/src/features/team-profile/team-profile.css`, `../apps/web/src/features/team-profile/team-profile.test.tsx`, `ux-overhaul/inventory/17-team-brief.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#type`

## Goal

Prototype `#/j/team/t13`: what a judge reads before scoring, readable in one pass.

## Scope

- Back link "Teams"; pitch chip; team name (h1); "project · track"; action: red **Score this team** or "You scored N / max" badge.
- Three columns ≥1120px: section index (sticky), prose sections from the existing brief fields (problem, solution, customer and buyer, revenue model, traction or whatever the registration holds — no invented sections), Team panel (members with role/programme). Two columns ≥900px (index hidden), one on phones.
- Keep the `TeamProfileSummary` export and its props (the organizer drawer in spec 12 uses it); restyle only.
- Uses `PageState` with the `brief` skeleton through the route in spec 16.

## Explicit non-scope

- Organizer drawer → spec 12.

## Reuse first

- Existing team brief query and field labels.

## Steps

1. Rebuild layout; keep data mapping.
2. Tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/team-profile/team-profile.test.tsx` passes: sections render only for fields that exist; members list; Score button vs scored badge. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Team profile 8/8 and organizer roster cross-check 24/24. Full suite 380/380, typecheck, lint and build passed.

| Finding | Fix |
| --- | --- |
| The previous tablet layout kept the section index and moved the roster below the brief. | The index hides below 1120px and the roster stays beside the brief until the single-column breakpoint. |
| A blank registration group could create an empty section and index link. | Sections are shown only when at least one field is present. Dates or traction text are never inferred. |
| The scored action had the same visual weight as scoring a new ballot. | A scored badge shows the submitted score and still opens the read-only ballot. |
| The phone layout needs the roster after a long brief. | Compared desktop, tablet and phone captures in output/ux-overhaul/17/. All fit without sideways page overflow. |
