# Spec 92 — Events button, event header and page heads

**Status:** Done
**Depends on:** Spec 88
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/shell.tsx`, `../apps/web/src/shared/ui/shell.css`, `../apps/web/src/shared/ui/shell.test.tsx`, `../apps/web/src/shared/ui/page-head.tsx`, `../apps/web/src/shared/ui/page-head.test.tsx`, `judge-panels/inventory/92-shell-and-page-head.md`
**Reuses:** `../apps/web/src/shared/ui/button.tsx`, `../apps/web/src/shared/ui/badge.tsx`

## Goal

Rules 7, 8, 9 and 6 (judge menu) of spec 88 in the shared shell, plus one page-head component every screen uses.

## Scope

- **Top bar:** Events becomes a button (calendar icon + "Events"), secondary-button styling when inactive and the filled style when on Events; same on phones.
- **Event header:** status chip and Current event / Read only chip right after the event name and edition; Make current alone on the right; tabs unchanged.
- **`PageHead`** (new): title, optional one-line help, optional primary action aligned to the title's first line on the right; on phones the action drops under the help at full width. Unit-tested.
- **Judge account menu:** detail no longer says "Judge {seat}" — show "Judge" only.

## Explicit non-scope

- Using `PageHead` on each screen → specs 93–95.

## UX bar

Keep the current look exactly: same tokens, type, colours, radii (see `DESIGN-SYSTEM.md`). Change placement, grouping and copy only. Check at 1440×900, 1024×768 and 390×844 with screenshots saved under `output/judge-panels/<spec>/`, compare with the same page in `output/nav-redesign/86/`, and fix: misaligned actions, detached controls, repeated buttons, sideways scroll, touch targets under 44 px on phones. Put a findings table (finding, fix) in the Log.

## Steps

1. Restyle the Events button and event header placement.
2. Add `PageHead` with tests.
3. Screenshot at the three sizes.

## Done when

- [x] `npm test -- apps/web/src/shared/ui/shell.test.tsx` passes: Events renders as a button with an icon on an event page; status chips render inside the title block; judge menu has no seat number. [unit]
- [x] `npm test -- apps/web/src/shared/ui/page-head.test.tsx` passes: title, help and action render; action is optional. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 11 shell and PageHead tests passed. Wave 1 passed all 343 unit tests, typecheck, lint and build. Compared Events and Teams against the Nav Redesign captures at 1440 × 900, 1024 × 768 and 390 × 844. All six screenshots are in output/judge-panels/92/.

| Finding | Fix |
| --- | --- |
| The inactive Events control looked like a label | Used the existing secondary button style and a calendar icon. The phone touch target is 48 px. |
| Make current and the status were clustered under the title on phones | Moved status into the title group and aligned Make current on the right. No page-level horizontal overflow at the three widths. |
| Existing feature headings aligned actions below the title | Added PageHead. Feature screens adopt it in the later specs. |
