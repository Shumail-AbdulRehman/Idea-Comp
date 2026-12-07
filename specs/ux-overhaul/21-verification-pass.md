# Spec 21 — Verification pass

**Status:** Not started
**Depends on:** 00-20
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `ux-overhaul/INVENTORY.md`, `ux-overhaul/PROGRESS.md`, `ux-overhaul/inventory/21-verification-pass.md`
**Reuses:** `ux-overhaul/inventory/`, `../docs/planning/ux-overhaul/intake.md`, `../design/r5/gallery.html`

## Goal

Prove the overhaul from a clean install, against spec 00 and the approved design.

## Scope

- Clean install; typecheck, lint, build, whole unit suite, whole browser suite; real counts in the Log.
- Re-check every `Done when` of 01–20 and the 11 decisions of spec 00 in the running app; log mismatches.
- Loading audit: on every page, confirm the bar never remounts on navigation, the page's own skeleton appears only on first load (≥200 ms), refetches never show a skeleton, and the old layout-name mapping from spec 05 is gone (no `withShell`, no generic layouts).
- Duplication sweep: no second menu/drawer/dialog implementation outside `shared/ui`; no raw colours outside tokens.css; `needsMemberReview` UI gone.
- Final screenshots of every page at 1440×900, 1024×768 and 390×844 to `output/ux-overhaul/21/`, compared side by side with `design/r5/gallery.html`; list any difference.
- Fold inventory fragments into `INVENTORY.md`; set every row in `PROGRESS.md`.

## Explicit non-scope

- Deploying → README Known gaps (the operator deploys with the user's OK).

## Reuse first

- The spec 20 suite and its screenshots.

## Steps

1. Clean install and both suites.
2. Re-checks, audits, screenshots.
3. Fold inventory and the tracker.

## Done when

- [ ] From a clean install, `npm test` and `npm run test:e2e` both pass with 0 failures; counts in the Log. [suite]
- [ ] Every `Done when` of 01–20 and every decision of spec 00 is re-checked; mismatches logged. [static]
- [ ] Loading audit and duplication sweep done with results in the Log. [static]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
