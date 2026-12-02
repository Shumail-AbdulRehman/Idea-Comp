# Spec 55 — Organizer Teams and Judges screens

**Status:** Done
**Depends on:** Spec 44
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/organizer-setup/setup.css`, `../apps/web/src/features/organizer-setup/setup.test.tsx`, `../apps/web/src/features/organizer-setup/team-members.tsx`, `../apps/web/src/features/organizer-setup/team-registration-fields.tsx`, `ui-redesign/inventory/55-organizer-rosters.md`
**Reuses:** `../packages/contracts/src/configuration.ts`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

Restyle the organizer's roster screens to the approved system without changing what they can do.

## Scope

- **Teams**: the page title with a count, search, "Add team" and "Import" actions, and a table with pitch, team and project, lead, members, and entry ID. The team form keeps its groups (registration, members, business model) in a dialog or side sheet styled like the design.
- **Judges**: one card per seat with the name, the masked login ID with a copy action, and the regenerate and reset actions as they exist today.
- **Roster lock**: once judging starts, editing actions are disabled with the visible reason "The roster is locked while judging is open."
- Keep every existing validation and error message, restyled with the form error pattern.

## Explicit non-scope

- The judge-facing brief → spec 53.
- The organizer shell → spec 47.

## Reuse first

- Keep the configuration requests, CSV import and form schema unchanged.

## Steps

1. Restyle the Teams and Judges screens and the form.
2. Add the lock reasons.
3. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/organizer-setup/setup.test.tsx` passes. It checks that the edit actions are disabled with the lock reason during judging, that search filters the table, and that validation errors still show. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Twelve focused tests passed. Teams, Judges and team dialogs were checked at all three sizes. The API generates IDs for new judges and supplies neither assigned-ID rotation nor ballot counts per judge. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
