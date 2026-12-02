# Spec 04 — Rank and privacy policy

**Status:** Done
**Depends on:** Spec 03
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `packages/contracts/src/ranking.ts`, `packages/contracts/src/ranking.test.ts`, `specs/inventory/04-ranking-policy.md`
**Reuses:** `ARCHITECTURE.md`

## Goal

Provide a pure ranking and score visibility policy for server read models.

## Scope

- Sum validated scores with exact integers. Rank only teams with all required submissions. Assign dense ties and deterministic display order.
- Compute maximum and display percentages separately from rank comparison. Withhold individual peer scores until the viewer has submitted their ballot.
- Represent awaiting teams with progress and absent combined rank and totals. Keep comments out of all outputs.

## Explicit non-scope

- Transport and authorization for standings → spec 13.

## Reuse first

- Review `ARCHITECTURE.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] ranking.test.ts proves first and lower ties, missing ballots, exact ordering and per-viewer masking. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Four ranking tests passed. They cover dense ties, exact totals, percentage calculation, omission of incomplete combined totals, masking and rank removal after unlock. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
