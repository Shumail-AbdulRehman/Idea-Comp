# Spec 02 — Stage Desk visual foundations

**Status:** Done
**Depends on:** Spec 01
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/web/src/shared/styles/`, `apps/web/src/shared/ui/`, `apps/web/public/fonts/`, `apps/web/components.json`, `specs/inventory/02-visual-foundations.md`
**Reuses:** `design/v3/tokens.css`, `design/v3/assets/Geist-Variable.woff2`, `design/v3/assets/Geist-LICENSE.txt`, `DESIGN-SYSTEM.md#foundations`

## Goal

Create the common visual materials and app frame for the approved Stage Desk.

## Scope

- Transcribe tokens, font license and focus behavior to the web workspace. Register local shadcn-compatible button, badge and panel primitives and a reusable shell.
- Build app frame regions for branding, keyboard navigation, event heading, session state and signed-in identity.
- Keep attribution, responsive nav and mobile focus order. Shell links remain keyboard accessible and expose their current route.

## Explicit non-scope

- Dashboard layout and rehearsal data → spec 05.

## Reuse first

- Review `design/v3/tokens.css`, `design/v3/assets/Geist-Variable.woff2`, `design/v3/assets/Geist-LICENSE.txt`, `DESIGN-SYSTEM.md#foundations` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] shared/ui/shell.test.tsx verifies navigation names, current-route indication and session identity. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added licensed Geist, approved design tokens, shared shadcn-compatible Button, Badge and Panel, and the responsive Shell. The shell unit test passed and its output was inspected at the three design sizes. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
