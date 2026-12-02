# Spec 11 — Ballot revisions, submit and unlock

**Status:** Done
**Depends on:** Spec 09
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/api/src/features/ballot/`, `packages/contracts/src/ballot.ts`, `specs/inventory/11-ballot-transactions.md`
**Reuses:** `ARCHITECTURE.md`, `apps/api/src/features/lifecycle/`

## Goal

Persist draft scores, protect submissions and support audited unlock.

## Scope

- Authorize the assigned judge and same-event team. Return all current active criteria and own scores only. Validate partial drafts and complete submit payloads against the sole official RIXON 26 rubric of ten criteria.
- Use revision and transaction checks to prevent a stale autosave replacing a newer or submitted ballot. Preserve safe retry information.
- Require explicit organizer unlock and reason. Unlock transitions a submission back to draft and invalidates team eligibility using post-commit resource hints.

## Explicit non-scope

- Autosave feedback and submit interaction → spec 19.

## Reuse first

- Review `ARCHITECTURE.md`, `apps/api/src/features/lifecycle/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] ballot/ballot.test.ts checks stale revision rejection, incomplete and duplicate score rejection, and immutable submissions. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Implemented revision-guarded autosaves, complete submit and audited unlock. Unit and integrated tests prove stale, incomplete and CSRF rejection, saved reloads, lock and eligibility changes.
