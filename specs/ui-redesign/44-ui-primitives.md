# Spec 44 — UI primitives

**Status:** Done
**Depends on:** Spec 43
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/button.tsx`, `../apps/web/src/shared/ui/badge.tsx`, `../apps/web/src/shared/ui/panel.tsx`, `../apps/web/src/shared/ui/segmented.tsx`, `../apps/web/src/shared/ui/toast.tsx`, `../apps/web/src/shared/ui/ui.css`, `../apps/web/src/shared/ui/primitives.test.tsx`, `ui-redesign/inventory/44-ui-primitives.md`
**Reuses:** `../apps/web/src/shared/ui/utils.ts`, `DESIGN-SYSTEM.md#components`, `DESIGN-SYSTEM.md#states`, `DESIGN-SYSTEM.md#motion`

## Goal

Make the shared building blocks match the approved design, so every screen spec composes them instead of styling its own.

## Scope

- **Button**: the variants primary, live, secondary, quiet and ghost-on-dark, plus sizes default and large. Keep the existing `asChild` behaviour and the variant prop name. Map the old variant names that features pass today to the new ones, so nothing breaks before each screen is restyled.
- **Badge**: the tones neutral, ok, warn and live, with an optional dot. The live dot pulses, except under reduced motion.
- **Panel**: the card surface from DESIGN-SYSTEM.md, with an optional header row (title on the left, an action or count on the right).
- **Segmented** (new): a labelled pill group of toggle buttons with `aria-pressed`. It is controlled through a value and a change callback.
- **Toast** (new): an ink status pill shown with `role="status"`. It leaves after about 3 seconds and uses the toast motion from the table.
- `ui.css` holds these styles. Each component imports it.

## Explicit non-scope

- The top bar and the navigation → spec 47.
- The stage panel and the run of show → spec 49.
- The scorecard dock and the score targets → spec 50.

## Reuse first

- Keep the variant mechanism and `cn` from `utils.ts`. Do not add a second class-merging helper.

## Steps

1. Restyle Button, Badge and Panel. Add the variant mapping.
2. Add Segmented and Toast.
3. Write the tests.

## Done when

- [x] `npm test -- apps/web/src/shared/ui/primitives.test.tsx` passes. It checks that each button variant renders its class, that the old variant names still render, that Segmented reports the pressed value and moves `aria-pressed`, and that Toast renders with `role="status"` and leaves after its timeout. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Focused shared primitive tests: 18 passed. The live button uses a slightly deeper blend of the approved red tokens to achieve 4.56:1 contrast with white text. W2 gate: 110 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
