# Spec 96 — Judge-side standings for any panel size

**Status:** Done
**Depends on:** Spec 90
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/leaderboard/leaderboard.tsx`, `../apps/web/src/features/leaderboard/leaderboard.css`, `../apps/web/src/features/leaderboard/leaderboard.test.tsx`, `../apps/web/src/features/dashboard/dashboard.fixture.ts`, `judge-panels/inventory/96-judge-standings.md`
**Reuses:** `../packages/contracts/src/ranking.ts`

## Goal

The judge's leaderboard works for 1–20 judges (rule 6).

## Scope

- Remove `panelSize = 3`; use the panel length. Ballot dots scale (compact "6 of 7 in" text when more than 7 judges). Copy "all three judges" → "every judge". Judge chips show "You" or initials, not "J{seat}".
- Fixture with a 7-judge panel.

## Explicit non-scope

- Organizer screens → specs 93–95.

## UX bar

Keep the current look exactly: same tokens, type, colours, radii (see `DESIGN-SYSTEM.md`). Change placement, grouping and copy only. Check at 1440×900, 1024×768 and 390×844 with screenshots saved under `output/judge-panels/<spec>/`, compare with the same page in `output/nav-redesign/86/`, and fix: misaligned actions, detached controls, repeated buttons, sideways scroll, touch targets under 44 px on phones. Put a findings table (finding, fix) in the Log.

## Steps

1. Use the real panel size and new labels.
2. Update tests.

## Done when

- [x] `npm test -- apps/web/src/features/leaderboard/leaderboard.test.tsx` passes with 1- and 7-judge panels; no "J1"-style labels and no "three" copy. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 18 focused tests and 352 full-suite tests passed. Typecheck, lint and build passed. Checked the live seven-judge leaderboard at all three widths without page-level overflow. The Nav Redesign set has no judge leaderboard capture, so the same-screen UI Redesign captures served as the baseline.

| Finding | Fix |
| --- | --- |
| Three reserved dots could mislabel a panel with gaps or more judges | Rendered dots from current assignments and compact counts above seven. |
| Seat labels and long score breakdowns reduced readability | Used initials and full accessible names, and moved large breakdowns into the existing disclosure. |
| Seven dots compete with missing-ballot links in narrow cards | Moved the reason to its own line when the panel has more than four judges. Captures are in output/judge-panels/96/. |
