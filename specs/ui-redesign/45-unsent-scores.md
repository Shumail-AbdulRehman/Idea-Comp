# Spec 45 — Unsent scores on this device

**Status:** Not started
**Depends on:** Spec 42
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/evaluation/unsent-scores.ts`, `../apps/web/src/features/evaluation/unsent-scores.test.ts`, `ui-redesign/inventory/45-unsent-scores.md`
**Reuses:** `../packages/contracts/src/rubric.ts`

## Goal

A judge who reloads or loses the session halfway through scoring gets their picks back. Nothing is sent to the server before they confirm.

## Scope

- Add a small module that reads, writes and clears unsent picks in the browser's local storage. The key is built from the competition, the judge and the team.
- A stored record holds the criterion picks and the time they were saved. A record that does not parse, or names criteria that no longer exist, is dropped silently.
- Offer a clear-all for one judge, which sign-out can use.
- If storage is unavailable (private mode, quota), the module does nothing and never throws.

## Explicit non-scope

- Wiring it into the scorecard: restoring on open, saving on each pick and clearing after submit → spec 50.

## Reuse first

- Validate stored data with zod, the same way the contracts do.

## Steps

1. Write the module and its tests.

## Done when

- [ ] `npm test -- apps/web/src/features/evaluation/unsent-scores.test.ts` passes. It checks a round trip per judge and team, that judges are kept apart, that a corrupt record is dropped, that clear and clear-all work, and that a throwing storage leaves the module silent. [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]

