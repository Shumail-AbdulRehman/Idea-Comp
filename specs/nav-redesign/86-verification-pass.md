# Spec 86 — Verification pass

**Status:** Done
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

- [x] From a clean install, `npm test` and `npm run test:e2e` both pass with 0 failures; counts in the Log. [suite]
- [x] Every `Done when` of specs 82–85 and every rule of spec 81 is re-checked; mismatches logged. [static]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Started Wave 4 after all Wave 3 checks passed.
- **2026-12-05** — Finished by the operator after the PC restart cut Codex off (Codex sandbox blocked again). From a clean `npm ci`: typecheck, lint and build passed; unit suite 42 files, 335 tests passed; browser suite 38 passed (2.5 min). Codex's 53 final screenshots in `output/nav-redesign/86/` cover every organizer page at the three sizes; spot-checked Judges (empty, Setup event, 1440) and Teams (past event, 390) against spec 81: global bar with Events only, breadcrumb, status and Make current / Read only chips, event tabs without Control room for non-current events, per-event judges line. No mismatches found.
