# Spec 21 — Organizer presentation control

**Status:** Done
**Depends on:** Spec 11, Spec 15, Spec 16
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/presentation/`, `specs/inventory/21-presentation-ui.md`
**Reuses:** `packages/contracts/src/lifecycle.ts`, `packages/contracts/src/ballot.ts`, `apps/web/src/shared/ui/`

## Goal

Give organizers presenter control and a clear view of judging completion.

## Scope

- Rebuild the Stage Desk presenter controls and roster chooser. Show panel ballot progress and a score-free judge-by-team completion matrix.
- List missing pairs and explain why close is unavailable. Require explicit reopen and unlock with reason through guarded dialogs.
- Surface pending and stale errors near the relevant action. Refresh on server commits and reconnect.

## Explicit non-scope

- Branding, roster CSV and rubric configuration → spec 22.

## Reuse first

- Review `packages/contracts/src/lifecycle.ts`, `packages/contracts/src/ballot.ts`, `apps/web/src/shared/ui/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] presentation/presentation.test.tsx verifies missing submission explanation, next-team controls, and reason validation. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented organizer presentation, missing submission matrix, pending work, close/reopen, audited unlock and guarded demo reset. Browser tests cover each action and refusal with missing ballots.
