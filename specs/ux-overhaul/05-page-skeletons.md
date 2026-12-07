# Spec 05 — One skeleton per page

**Status:** Done
**Depends on:** Spec 01
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/loading.tsx`, `../apps/web/src/shared/ui/loading.css`, `../apps/web/src/shared/ui/loading.test.tsx`, `ux-overhaul/inventory/05-page-skeletons.md`
**Reuses:** `DESIGN-SYSTEM.md#skeletons`, `../design/r5/v3/app.js`

## Goal

Twelve page skeletons shaped like their pages (decision 9), plus the delay rule, replacing the eight generic layouts and the fake-shell mode.

## Scope

- Skeletons, each matching its approved screen's blocks and sizes (the `SK` map in `design/r5/v3/app.js` is the picture; rebuild with React and tokens): `events`, `setup`, `control`, `teams`, `judges`, `criteria`, `results`, `desk`, `jteams`, `brief`, `score`, `board`. Page heads show one bone per real action button.
- `PageSkeleton` component: takes the page key and a label; renders inside the content slot only (no bar, no tabs); `aria-busy` region with one polite label; appears only after 200 ms (renders nothing before that); content that replaces it fades in.
- Remove `withShell` and the old layout names. Callers still compile through a temporary mapping from the old names to the new keys, logged in the inventory fragment; spec 08 and the screen specs switch to the new keys and spec 21 checks the mapping is gone.
- Shimmer from spec 01; static under reduced motion; dark bones on the stage panels (`--stage-3` on the stage side panel).

## Explicit non-scope

- Deciding when to show a skeleton in frames and pages → spec 08. Screens using them → specs 09–19.

## Reuse first

- Bones use tokens only; keep the existing `pr-bone` class family if practical.

## Steps

1. Build the twelve skeletons and the delay.
2. Tests; inventory fragment with the key list.

## Done when

- [x] `npm test -- apps/web/src/shared/ui/loading.test.tsx` passes: each of the 12 keys renders a busy region with its label; nothing renders before 200 ms (fake timers); no skeleton renders a header bar or tab list; Teams and Results skeletons show two action bones. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Skeleton tests 15/15; whole suite 370/370. Typecheck, lint and build passed. Removed the fake chrome and kept the temporary legacy adapter for the frames and screens. Content fade is available to PageState.
