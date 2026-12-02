# Spec 14 — Seed and reset demonstration data

**Status:** Done
**Depends on:** Spec 04, Spec 07
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/api/src/features/demo/`, `specs/inventory/14-demo-fixture.md`
**Reuses:** `design/v3/preview.js`, `ARCHITECTURE.md`, `packages/contracts/src/ranking.ts`

## Goal

Create the deterministic, replaceable demonstration dataset.

## Scope

- Seed 24 teams, three judges and an organizer, the ten official RIXON 26 criteria, multiple ballot states and tied placements.
- Make repetition safe, guard demo fixtures with server opt-in and hash credentials. Reset only the marked demo competition transactionally.
- Provide a deterministic bootstrap for isolated e2e databases and document fixture values in the inventory fragment.

## Explicit non-scope

- Demonstration setup commands and walkthrough → spec 23.

## Reuse first

- Review `design/v3/preview.js`, `ARCHITECTURE.md`, `packages/contracts/src/ranking.ts` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] demo/demo.test.ts proves fixture uniqueness, seed/reset scoping and expected ranking and role states. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Seeded one marked RIXON 26 demo with 24 teams, three judges, the one official ten-criterion rubric, partial ballots and tied ranks. The seed/reset integration tests verify deterministic output and isolation. Production rejects demo sign-in.
