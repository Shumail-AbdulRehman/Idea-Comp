# Spec 98 — Verification pass

**Status:** Done
**Depends on:** 88-97
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `judge-panels/INVENTORY.md`, `judge-panels/PROGRESS.md`, `judge-panels/inventory/98-verification-pass.md`
**Reuses:** `judge-panels/inventory/`, `../docs/planning/judge-panels/intake.md`

## Goal

Prove the feature from a clean install and against spec 88.

## Scope

- Clean install, typecheck, lint, build, whole unit suite, whole browser suite; real counts in the Log.
- Re-check every `Done when` of 89–97 and the 13 rules of spec 88 in the running app; log mismatches.
- Migration rehearsal on a throwaway `pitchrank_rehearsal` DB: a completed 3-judge event keeps its ranking after the new migration.
- Final screenshots of every organizer page at the three sizes to `output/judge-panels/98/`, compared with `output/nav-redesign/86/` — the look must be the same apart from the agreed placement changes.
- Fold inventory fragments into `INVENTORY.md`; set every row in `PROGRESS.md`.

## Explicit non-scope

- Deploying → README Known gaps (the operator deploys with the user's OK).

## Steps

1. Clean install and both suites.
2. Re-check, rehearse the migration, screenshot.
3. Fold inventory and the tracker.

## Done when

- [x] From a clean install, `npm test` and `npm run test:e2e` both pass with 0 failures; counts in the Log. [suite]
- [x] Every `Done when` of 89–97 and every rule of spec 88 is re-checked; mismatches logged. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Clean npm install in a separate checkout passed 362 unit tests across 44 files, 43 browser tests, typecheck, lint and build. Supplied the matching cached Prisma schema engine locally after an EROFS error. The fresh-schema seat test, migration checksum review, all 13 product rules and all 89–97 completion gates were re-checked. The completed three-judge rehearsal preserved totals 14, 14, 12 and 10 and ranks 1, 1, 2 and 3. Compared 36 organizer captures at the required widths and inspected two local-scroll captures under output/judge-panels/98/. No unresolved mismatch in the checked views.
