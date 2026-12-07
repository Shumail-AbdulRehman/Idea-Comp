# Spec 93 — Judges and Teams screens

**Status:** Done
**Depends on:** Spec 91, Spec 92
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/organizer-setup/setup.css`, `../apps/web/src/features/organizer-setup/setup.test.tsx`, `judge-panels/inventory/93-judges-and-teams-screens.md`
**Reuses:** `../apps/web/src/shared/ui/page-head.tsx`, `../apps/web/src/features/organizer-event/event-api.ts`

## Goal

Rules 11 and 12 of spec 88.

## Scope

- **Judges:** replace the three seat cards with a list of any length: name, login ID with copy and regenerate, ballots received "11/19" with a small bar, actions (rename, remove). Header "Judges for <event>" via `PageHead` with Add judge; counter "N of 20 judges". Add works in Setup and Judging (hide at 20 with the reason); remove shows the `JUDGE_HAS_SCORES` reason inline instead of the button for scored judges. Empty state keeps one Add judge button. No "Seat" text anywhere.
- **Teams:** `PageHead` with Add team / Import CSV; each row shows Edit and a kebab menu holding Deactivate/Activate and Delete (existing dialogs and rules unchanged).

## Explicit non-scope

- Control room → spec 94. Events/Results → spec 95.

## UX bar

Keep the current look exactly: same tokens, type, colours, radii (see `DESIGN-SYSTEM.md`). Change placement, grouping and copy only. Check at 1440×900, 1024×768 and 390×844 with screenshots saved under `output/judge-panels/<spec>/`, compare with the same page in `output/nav-redesign/86/`, and fix: misaligned actions, detached controls, repeated buttons, sideways scroll, touch targets under 44 px on phones. Put a findings table (finding, fix) in the Log.

## Steps

1. Rebuild the Judges list and the Teams row actions.
2. Update tests.
3. Screenshot and fix.

## Done when

- [x] `npm test -- apps/web/src/features/organizer-setup/setup.test.tsx` passes, covering: 7 judges render as 7 rows with no "Seat" text; Add judge is shown during Judging and hidden at 20 with "20 of 20 judges"; a judge with submitted ballots shows the removal reason; a team row has Edit plus a menu with Deactivate and Delete. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — 43 focused roster and configuration tests and 356 full-suite tests passed. Typecheck, lint and build passed. The login regeneration action required extending the existing judge PATCH and setup contract. Verified six responsive page captures and both phone menus under output/judge-panels/93/ against the Nav Redesign baseline. Verified Escape and the team delete dialog in Chrome.

| Finding | Fix |
| --- | --- |
| Three seat cards crowded the account controls and could hide judges | Used a roster with masked IDs, ballot progress and a row actions disclosure. Menu content mounts on demand. |
| Submitted ballots prevented removal without an explanation in the roster | Displayed the reason on the row, including ballots for inactive teams. |
| Team row actions competed with the roster information | Kept Edit visible and moved activation and deletion into the disclosure. |
| Import CSV took the first position in the phone page head | Moved the full-width Add team above the import action. Verified the updated captures at all three widths. |
