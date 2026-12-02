# Spec 17 — Live Judge Dashboard wiring

**Status:** Done
**Depends on:** Spec 05, Spec 12, Spec 15, Spec 16
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/dashboard-live/`, `specs/inventory/17-dashboard-live.md`
**Reuses:** `apps/web/src/features/dashboard/`, `packages/contracts/src/dashboard.ts`, `apps/web/src/shared/http/`, `apps/web/src/shared/live/`

## Goal

Connect the approved Judge Dashboard to protected reads and live updates.

## Scope

- Register the authenticated judge dashboard route and call the typed read endpoint. Preserve explicit isolated local demo entry established in spec 05.
- Use a TanStack Query resource keyed by user and competition. Refetch initial, on committed invalidation and on reconnect. Clear stale identity when auth changes.
- Show loading, absent presenter, dropped live connection and recovery states while keeping scope and displayed counts accurate.

## Explicit non-scope

- Team roster and scoring page content → spec 18 and spec 19.

## Reuse first

- Review `apps/web/src/features/dashboard/`, `packages/contracts/src/dashboard.ts`, `apps/web/src/shared/http/`, `apps/web/src/shared/live/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] dashboard-live/dashboard-live.test.tsx proves authenticated read, missed-update recovery and visible error with retry. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Connected the approved Judge Dashboard to the authenticated query and live event source. Tests verify failure/retry and reconnect. Browser test changed the presenter for two separate judge sessions.
