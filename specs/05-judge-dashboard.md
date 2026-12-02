# Spec 05 — Judge Dashboard rehearsal surface

**Status:** Done
**Depends on:** Spec 02, Spec 03
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/dashboard/`, `specs/inventory/05-judge-dashboard.md`
**Reuses:** `design/v3/index.html`, `design/v3/stage-desk.css`, `DESIGN-SYSTEM.md#shell-and-composition`, `packages/contracts/src/dashboard.ts`, `apps/web/src/shared/ui/`

## Goal

Deliver the first application page using the approved Stage Desk and realistic demonstration data.

## Scope

- Render the current pitch, context action, 24-segment personal progress, the next three teams and recent submissions from a typed view model.
- Use a self-contained fictional fixture for local rehearsal. Expose it through an explicit development-only demo branch. Production loads an honest unavailable state until spec 17 connects authorization and reads.
- Make all presenter actions and destinations point to the app route they will own. Show unavailable features through the shared guard while their pages are being built. No in-memory simulation of submissions inside the dashboard.
- Follow Stage Desk typography, compact mobile navigation and empty presenter/recent results handling. Capture three visual review screenshots against the implemented route.

## Explicit non-scope

- Authenticated data and Socket.IO wiring → spec 17.

## Reuse first

- Review `design/v3/index.html`, `design/v3/stage-desk.css`, `DESIGN-SYSTEM.md#shell-and-composition`, `packages/contracts/src/dashboard.ts`, `apps/web/src/shared/ui/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] dashboard.test.tsx confirms presenter action for draft, submitted and not started, exact progress, queue and no-presenter text. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented /demo with the approved Stage Desk and realistic fixture data. Four dashboard tests passed. Captured and inspected 1440 × 900, 1024 × 768 and 390 × 844. Verified primary action placement and the pending-page return route. The production asset bundle excludes demo fixtures. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
