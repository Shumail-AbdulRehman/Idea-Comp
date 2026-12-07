# Spec 03 — Menu, drawer, dialog and toast primitives

**Status:** Done
**Depends on:** Spec 01
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/menu.tsx`, `../apps/web/src/shared/ui/menu.test.tsx`, `../apps/web/src/shared/ui/drawer.tsx`, `../apps/web/src/shared/ui/drawer.test.tsx`, `../apps/web/src/shared/ui/dialog.tsx`, `../apps/web/src/shared/ui/dialog.test.tsx`, `../apps/web/src/shared/ui/toast.tsx`, `../apps/web/src/shared/ui/primitives.test.tsx`, `../apps/web/src/shared/ui/overlay.css`, `ux-overhaul/inventory/03-menu-drawer-dialog.md`
**Reuses:** `DESIGN-SYSTEM.md#drawer-and-dialogs`, `DESIGN-SYSTEM.md#motion`, `../apps/web/src/shared/ui/button.tsx`

## Goal

One accessible menu, one side drawer, one modal dialog and the toast, so screens stop hand-building them.

## Scope

- **Menu:** trigger button + list of items; item may be disabled with a visible second line giving the reason ("Not possible: has submitted ballots"); danger tone; separators; opens from the trigger with the pop motion, closes instantly on choice, Esc or outside click; focus returns to the trigger; arrow keys move between items; `aria-haspopup`/`aria-expanded`. Right-aligned variant.
- **Drawer:** native `<dialog>` opened modally from the right; header (optional chip, title, meta, close), scrolling body, footer slot; Esc and close return focus; drawer motion; full width on phones.
- **Dialog:** native modal `<dialog>` with title, body, actions; prevents closing while a write is pending; returns focus. Existing ad-hoc dialogs move to it in their screen specs.
- **Toast:** restyle to DESIGN-SYSTEM (ink pill, check icon, bottom centre, auto-hide 2.2 s, polite live region); API unchanged.

## Explicit non-scope

- Using them in screens → specs 04 and 09–19.

## Reuse first

- `Button` for every control; Lucide icons; keyframes from spec 01's ui.css.

## Steps

1. Menu, drawer, dialog with tests.
2. Toast restyle.
3. Inventory fragment with each component's props.

## Done when

- [x] `npm test -- apps/web/src/shared/ui/menu.test.tsx` passes: opens and closes, Esc returns focus, disabled item shows its reason and cannot be chosen, arrow keys move focus. [unit]
- [x] `npm test -- apps/web/src/shared/ui/drawer.test.tsx` and `dialog.test.tsx` pass: open modally, close button and Esc close, focus returns, pending dialog refuses to close. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — The required 2.2 s toast conflicts with the existing tests in apps/web/src/shared/ui/primitives.test.tsx, which require the toast to stay visible after 2.8 s and disappear at 3 s. That file is outside this spec’s Owns list. Updating those assertions is required to keep the mandatory whole suite passing. Stopped before editing spec 03 code.
- **2026-12-07** — Unblocked by the planner: `primitives.test.tsx` added to Owns. Update only its Toast case to the 2.2 s timing; leave the other cases alone.
- **2026-12-07** — Focused menu, drawer, dialog and shared primitive tests 24/24. Native modal methods were stubbed at the jsdom seam. Full suite 377/377 (48 files), typecheck, lint and build passed.
