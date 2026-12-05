# Spec 86 — Verification pass

**Status:** Not started
**Depends on:** 81-85
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `nav-redesign/INVENTORY.md`, `nav-redesign/PROGRESS.md`, `nav-redesign/inventory/86-verification-pass.md`
**Reuses:** `nav-redesign/inventory/`, `../docs/planning/nav-redesign/brief.md`

## Goal

Prove the navigation redesign from a clean install and against spec 81.

## Scope

- Clean install, typecheck, lint, build, the whole unit suite with `PITCHRANK_TEST_DATABASE_URL`, and the whole browser suite. Real counts in the Log.
- Re-check every `Done when` of specs 82–85 and the seven rules of spec 81 in the running app; log mismatches.
- Final screenshot review of every organizer page at the three sizes (Setup event, judging event, past event) saved to `output/nav-redesign/86/`, with a findings table; fix nothing here — an unresolved finding becomes a new spec named in the Log.
- Fold inventory fragments into `INVENTORY.md`; set every row in `PROGRESS.md`.

## Explicit non-scope

- Deploying → README Known gaps (the operator deploys).

## Steps

1. Clean install and the suites; 2. re-check; 3. screenshots; 4. fold inventory and tracker.

## Done when

- [ ] From a clean install, `npm test` and `npm run test:e2e` both pass with 0 failures; counts in the Log. [suite]
- [ ] Every `Done when` of specs 82–85 and every rule of spec 81 is re-checked; mismatches logged. [static]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
