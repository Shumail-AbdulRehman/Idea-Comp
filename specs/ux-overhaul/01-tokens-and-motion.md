# Spec 01 — Tokens, motion and browser surfaces

**Status:** Done
**Depends on:** Spec 00
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/styles/tokens.css`, `../apps/web/src/shared/styles/tokens.test.ts`, `../apps/web/src/shared/styles/globals.css`, `../apps/web/src/shared/ui/ui.css`, `ux-overhaul/inventory/01-tokens-and-motion.md`
**Reuses:** `DESIGN-SYSTEM.md#tokens`, `DESIGN-SYSTEM.md#motion`, `../design/r5/v3/style.css`, `../design/r5/v3/motion.css`

## Goal

Every new token, motion rule and browser-surface style from the approved design exists once, in the shared styles, so the shell and screen specs only name tokens.

## Scope

- **tokens.css:** add the "New in this set" rows of DESIGN-SYSTEM.md (`--stage-3`, `--live-on-dark`, `--page-max`, `--gutter`, `--gap`, `--pad` new value, `--bar-h`, `--tabs-h`, `--ease-drawer`, the seven `--dur-*`), with the phone overrides (≤640px). Keep the legacy aliases that other code still uses; mark `--rail` and `--region` deprecated in a comment (the frames stop using them in spec 08).
- **globals.css:** `::selection`, thin themed scrollbars, caret colour, focus ring (2px `--focus`, offset 2px), balanced heading wrap, the reduced-motion rule from DESIGN-SYSTEM Motion. Remove the old left-rail layout rules only if nothing imports them (grep first; otherwise leave them for spec 08 to drop).
- **ui.css:** button press scale (not on touch), hover transitions with `--dur-hover`, the badge sizes (24px pill) and tones of DESIGN-SYSTEM Badges, panel heading 16px/680, segmented control look. Add the shared keyframes used later: content fade-in, skeleton shimmer, menu pop, modal in, drawer in, live ring, stage swap, toast in/out — each gated by `prefers-reduced-motion: no-preference`.

## Explicit non-scope

- Shell layout and its CSS → spec 04. Skeleton layouts → spec 05. Drawer/menu/toast components → spec 03.

## Reuse first

- Extend the existing `--ease-out` / `--ease-in-out`; do not add parallel easing tokens.
- Keep class names used by current components (`.pr-button-*`, `.pr-badge-*`, `.pr-panel*`, `.pr-segment*`).

## Steps

1. Add tokens and update `tokens.test.ts`.
2. Globals, then ui.css motion and states.
3. Write the inventory fragment (token names, keyframe names).

## Done when

- [x] `npm test -- apps/web/src/shared/styles/tokens.test.ts` passes: every new token from DESIGN-SYSTEM "New in this set" is defined, the palette values are unchanged, and no raw colour appears outside tokens.css. [unit]
- [x] `globals.css` contains `::selection`, scrollbar and reduced-motion rules; `ui.css` keyframes are all inside a `prefers-reduced-motion: no-preference` block. [static]
- [x] `npm test -- --maxWorkers=2` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Token suite 2/2 and whole unit suite 362/362. Typecheck, lint and build passed. Removed unreferenced rail selectors; retained the layout aliases used by existing screens.
