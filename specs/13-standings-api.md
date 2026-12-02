# Spec 13 — Standings and event progress API

**Status:** Done
**Depends on:** Spec 04, Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/api/src/features/standings/`, `packages/contracts/src/standings.ts`, `specs/inventory/13-standings-api.md`
**Reuses:** `packages/contracts/src/ranking.ts`, `apps/api/src/features/session/`

## Goal

Return private live standings with progress and visible-score projections.

## Scope

- Authenticate an active judge within the event and map participant/ballot counts to leaderboard DTO.
- Use the shared ranking policy and include exact total and maximum for eligible teams. Return pending teams separately without combined totals or rank.
- Apply per-viewer masking before returning judge score detail. Exclude remarks and avoid any organizer/public standings endpoint.

## Explicit non-scope

- Presentation and mobile details → spec 20.

## Reuse first

- Review `packages/contracts/src/ranking.ts`, `apps/api/src/features/session/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] Session tests exercise signed-out and organizer rejection on the standings endpoint. Ranking tests prove exact totals, percentages, rank eligibility and masking. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added the private standings API. Ranking policy tests and browser coverage verify dense ties, submitted ballot qualification, private peer marks and /150 denominator.
