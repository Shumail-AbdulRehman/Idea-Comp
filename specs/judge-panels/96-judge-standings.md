# Spec 96 — Judge-side standings for any panel size

**Status:** Not started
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

- [ ] `npm test -- apps/web/src/features/leaderboard/leaderboard.test.tsx` passes with 1- and 7-judge panels; no "J1"-style labels and no "three" copy. [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
