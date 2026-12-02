# Spec 19 — Scoring and confirmation experience

**Status:** Done
**Depends on:** Spec 05, Spec 11, Spec 15
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/evaluation/`, `specs/inventory/19-evaluation-ui.md`
**Reuses:** `apps/web/src/shared/ui/`, `packages/contracts/src/ballot.ts`, `DESIGN-SYSTEM.md#components-and-states`

## Goal

Deliver fast accessible scoring with autosave and one submit action.

## Scope

- Render criterion-specific 1–5 radio controls against the sole server-provided rubric, the ten RIXON 26 software criteria. Show a maximum of 50 points. Keep five touch targets in one row, visible legend, optional private remarks and running summary.
- Autosave after a brief pause with revision checks. Show save status and retry/review for server or conflict failures. Do not add a manual Save draft action.
- Open confirmation from Submit evaluation once valid. Show team and current score, allow cancellation, then lock the confirmed ballot and offer next eligible team.

## Explicit non-scope

- Organizer presentation controls and unlock view → spec 21.

## Reuse first

- Review `apps/web/src/shared/ui/`, `packages/contracts/src/ballot.ts`, `DESIGN-SYSTEM.md#components-and-states` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] evaluation/evaluation.test.tsx covers native radio controls, debounced save, blocked incomplete submit, stale recovery, confirmation and read-only state. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented the official ten-criterion scorecard with a 50-point maximum, revision-safe autosave, local scoring progress, submit confirmation, recovery and read-only submitted state. Captured all three requested browser sizes.
