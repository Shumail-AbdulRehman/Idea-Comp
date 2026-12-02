# Spec 31 — Final submitted evaluations

**Status:** Done
**Depends on:** Spec 26
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/features/ballot/service.ts`, `../apps/api/src/features/ballot/routes.ts`, `../packages/contracts/src/ballot.ts`, `../apps/web/src/features/evaluation/evaluation.tsx`, `judging-simplification/inventory/31-final-ballots.md`
**Reuses:** `../apps/api/src/features/ballot/service.ts`, `../apps/web/src/features/evaluation/evaluation.tsx`, `DESIGN-SYSTEM.md#form-and-confirmation`

## Goal

Make each submitted evaluation permanent.

## Scope

- Remove the organizer unlock command and matrix action. Prevent overwrite, resubmit and transition back to draft.
- Use the existing review dialog to explain finality before the judge submits. Use clear read-only confirmation afterward.
- Keep scores in the form until final submission, remove draft endpoints and visible draft states, and treat legacy draft records as unsubmitted. Preserve rank rules and the all-submissions closing rule.

## Explicit non-scope

- Integrated immutability proof → spec 33.

## Reuse first

- Use the existing ballot service and transaction guard, organizer matrix and native evaluation dialog.

## Steps

1. Verify complete ballot writes are atomic and submitted rows reject later writes.
2. Remove draft and unlock actions from the API, scorecard and organizer controls.
3. Show finality in the confirmation and the read-only receipt. Keep the existing score policy.

## Done when

- [x] Ballot and evaluation tests prove the submitted state is final and the confirmation announces it. [unit]
- [x] The authenticated route registry exposes only read and submit actions for evaluations. [static]
- [x] The full Vitest suite passes. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Removed persisted draft behavior and the unlock action. Tests verified no write until confirmation, complete criteria validation, rejection of concurrent duplicate submit and immutable records even when judging reopens.
