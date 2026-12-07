# Spec 06 — Shared run-of-show strip

**Status:** Done
**Depends on:** Spec 01
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/run-of-show.tsx`, `../apps/web/src/shared/ui/run-of-show.css`, `../apps/web/src/shared/ui/run-of-show.test.tsx`, `ux-overhaul/inventory/06-run-of-show.md`
**Reuses:** `DESIGN-SYSTEM.md#run-of-show`, `../apps/web/src/features/dashboard/run-of-show.tsx`

## Goal

One run-of-show component for the Control room and the Judge desk: one block per team in pitch order, filling as ballots arrive.

## Scope

- Input: teams in pitch order, each with state (`complete`, `partial` with fraction, `onstage`, `upcoming`, `inactive`, and for the judge `scored` with optional score / `owed`), a short label, an href and an accessible name ("Pitch 09 Kiln, 7 of 8 ballots in").
- Heading row (title + one summary line), legend for the states in use, phones scroll sideways with labels hidden.
- Fill height animates (400 ms) when the fraction changes; reduced motion instant.
- Export the pitch-number formatter the old file exported (`pitchLabel`) so callers can move over.

## Explicit non-scope

- Switching the Desk to it and deleting the old file → spec 15. Using it in the Control room → spec 11.

## Reuse first

- Port the judge strip's existing logic from `dashboard/run-of-show.tsx`; don't change what "owed" means (ARCHITECTURE invariant 7).

## Steps

1. Component, CSS, tests.
2. Inventory fragment.

## Done when

- [x] `npm test -- apps/web/src/shared/ui/run-of-show.test.tsx` passes: one link per team in pitch order; each state renders its label and accessible name; the legend lists only states present; the partial block exposes its fraction. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Run-of-show tests 2/2; whole suite 372/372. Typecheck, lint and build passed. The strip has 36 px visual blocks within 44 px link targets on phones.
