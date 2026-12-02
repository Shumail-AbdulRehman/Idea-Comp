# Spec 22 — Organizer configuration screens

**Status:** Done
**Depends on:** Spec 10, Spec 15
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/organizer-setup/`, `specs/inventory/22-setup-ui.md`
**Reuses:** `packages/contracts/src/configuration.ts`, `apps/web/src/shared/ui/`, `DESIGN-SYSTEM.md#components-and-states`

## Goal

Expose setup controls in dedicated organizer pages using shared form patterns.

## Scope

- Build competition branding, team roster, judge assignment and a read-only RIXON 26 rubric section under one organizer setup feature. Add clear in-progress locks.
- Support CSV preview before commit, accessible row-level errors and review of proposed changes. Confirm password reset and explain the session effect.
- Expose setup-only active toggles and ordering controls while retaining visible read-only details outside setup.

## Explicit non-scope

- Full organizer journey verification → spec 24.

## Reuse first

- Review `packages/contracts/src/configuration.ts`, `apps/web/src/shared/ui/`, `DESIGN-SYSTEM.md#components-and-states` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] organizer-setup/setup.test.tsx verifies row errors prevent import and the official rubric renders read-only. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented event details, team and judge settings, CSV preview/import, and the read-only official rubric. Checked frozen structure and CSV row errors in browser.
