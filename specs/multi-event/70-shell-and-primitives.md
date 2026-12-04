# Spec 70 — Organizer bar: Criteria tab, event switcher, read-only banner, danger button

**Status:** Done
**Depends on:** Spec 59
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/shell.tsx`, `../apps/web/src/shared/ui/shell.css`, `../apps/web/src/shared/ui/shell.test.tsx`, `../apps/web/src/shared/ui/button.tsx`, `../apps/web/src/shared/ui/ui.css`, `../apps/web/src/shared/ui/primitives.test.tsx`, `multi-event/inventory/70-shell-and-primitives.md`
**Reuses:** `../design/r3/v3/index.html`, `DESIGN-SYSTEM.md#navigation`, `DESIGN-SYSTEM.md#read-only-banner`, `DESIGN-SYSTEM.md#dialogs`, `../apps/web/src/shared/ui/badge.tsx`

## Goal

The shared top bar can show any event: a switcher link, five organizer tabs, the Setup state, and the read-only mode for a past event. Buttons gain the one destructive variant.

## Scope

- **`shell.tsx` / `shell.css`**
  - Organizer tabs become Control room, Teams, Judges, Criteria, Results. The tab base path is passed in (it will be `/organizer/events/<id>`), not fixed to `/organizer`.
  - The organizer event name and edition become a link (to a path passed in) with a chevron and an accessible name "Switch event, current: <name>". Judges keep the plain name.
  - Status chip: "Setup" (neutral) replaces "Setting up"; keep the legacy labels working.
  - A read-only mode: hides the main tabs and renders the banner under the bar — event name, "Completed <date>", "Read only", and a "Back to <current event>" link (all passed in). Banner has `role="note"`.
  - Tabs never wrap; on phones (≤ 640 px) the tab row scrolls sideways with a hidden scrollbar.
  - Drop the hard-coded "RIXON 26 → Software entry" edition fallback; the edition is passed in.
- **`button.tsx` / `ui.css`**: a `danger` variant (`--live-ink` fill, white text) for the delete confirmation only.

## Explicit non-scope

- Fetching the event and choosing which mode to show → spec 71.
- Pages using the new props → specs 72–76.
- The judge bar → unchanged; the judge "event ended" screen → spec 78.

## Reuse first

- Keep `WorkspaceShell`, `AccountMenu` and `Badge`; extend their props. No new layout component.
- Tokens only from DESIGN-SYSTEM.md; the banner uses `--warn-bg` / `--warn-ink`.

## Steps

1. Extend the shell props and styles, keeping existing callers compiling (new props optional, today's behaviour by default).
2. Add the danger variant.
3. Extend the tests.

## Done when

- [x] `npm test -- apps/web/src/shared/ui/shell.test.tsx` passes: the organizer bar shows five tabs with Criteria fourth and links under the given base path; the event name is a link named "Switch event, current: …"; status SETUP reads "Setup". [unit]
- [x] The same file: read-only mode hides the tab list and renders a note with the event name, "Read only" and a "Back to …" link; the judge bar still shows three tabs and no switcher. [unit]
- [x] `npm test -- apps/web/src/shared/ui/primitives.test.tsx` passes with a case for the danger variant's class. [unit]
- [x] `grep -rnE "#[0-9A-Fa-f]{3,6}\b" apps/web/src/shared/ui/shell.css apps/web/src/shared/ui/ui.css` finds no new raw colour. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused shell and primitive tests passed (10 and 19), with 7 additional legacy frame and Results regression checks. The raw-colour scan found no matches.

- **2026-12-04** — Compared live, Setup, archive and delete states at 1440 × 900, 1024 × 768 and 390 × 844 using the real local app and a disposable entry for the new shell props. Fifteen screenshots are in `output/multi-event/70-shell/`. All had zero page overflow. Fixed the focused tab reveal in the phone strip. The mobile app keeps the switcher and account menu visible with a compact brand mark.

- **2026-12-04** — The final W1 gate passed with 200 unit tests, typecheck, lint and build. The rerun used `VITEST_MAX_WORKERS=4` after an existing roster search test timed out during parallel visual QA.
