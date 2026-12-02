# Spec 23 — Local operation and demo walkthrough

**Status:** Done
**Depends on:** Spec 14, Spec 17, Spec 20, Spec 21, Spec 22
**Model:** Light — `claude-haiku-5-5` · `gpt-6-luna` · `gemini-3.5-flash-lite`
**Issue:** —
**Owns:** `README.md`, `.env.example`, `scripts/local-check.mjs`, `scripts/local-check.test.mjs`, `specs/inventory/23-local-operations.md`
**Reuses:** `ARCHITECTURE.md`, `apps/api/src/features/demo/`

## Goal

Document a reproducible no-container setup and safe demo operation.

## Scope

- Explain install, local PostgreSQL creation, env variables, migrate, seed and start, with separate demo opt-in and reset instructions.
- Document sign-in by role, independent judge browser contexts, presenter control, submissions, ties and close prerequisites.
- Add executable local diagnostics for config and prerequisites without echoing secrets. Explain common failure and recovery messages.

## Explicit non-scope

- Full multi-browser validation → spec 24.

## Reuse first

- Review `ARCHITECTURE.md`, `apps/api/src/features/demo/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] local-check.test.mjs exercises missing input and redacted results. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Documented no-container setup, deployment, real event bootstrap and demo operations. Added environment template and diagnostics that redact values.
