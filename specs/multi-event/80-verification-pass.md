# Spec 80 — Verification pass

**Status:** Not started
**Depends on:** 59-79
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `multi-event/INVENTORY.md`, `multi-event/PROGRESS.md`, `multi-event/inventory/80-verification-pass.md`
**Reuses:** `multi-event/inventory/`, `../design/r3/v3/index.html`, `../docs/planning/multi-event/intake.md`

## Goal

Prove the whole set from a clean install, against the spec texts and the approved design, before anything is deployed.

## Scope

- Clean install (`rm -rf node_modules && npm ci`), typecheck, lint, build, the whole unit suite with `PITCHRANK_TEST_DATABASE_URL` set, and the whole browser suite against a fresh `_e2e` database. Real counts in the Log.
- Re-check every `Done when` of specs 60–79 against the real tree; record each mismatch as "spec NN claimed X, actually Y".
- Re-check the eleven rules of spec 59 in the running app (disposable database).
- **Migration rehearsal**: restore a copy of the local `rixon26_live` database into a new throwaway database (never the original), run `prisma migrate deploy`, and confirm RIXON 26 is current and completed, with unchanged team, ballot and score counts and the same final ranking as before. Record the numbers.
- Duplication sweep (`../ui-redesign/INVENTORY.md` method): no second event lookup outside `event-scope.ts`, no second dialog primitive, no raw colours, no "× 5" maxima left.
- Fold every `inventory/NN-*.md` into `INVENTORY.md`; set every row in `PROGRESS.md`.
- Screen comparison with `design/r3/v3` at 1440 × 900, 1024 × 768 and 390 × 844 for Events, Criteria (both modes), Teams (live), Past event and Judge event ended.

## Explicit non-scope

- Deploying to the live server and running the migration there → README Known gaps (the operator does it, with a backup, per the live safety rules).
- New features found missing → a new spec numbered after 80.

## Steps

1. Clean install and the four static/unit commands; then the browser suite.
2. Walk every spec's `Done when`; then the migration rehearsal; then the sweep and the screens.
3. Fold the inventory, update the tracker, write the Log.

## Done when

- [ ] From a clean install, `npm test` (with `PITCHRANK_TEST_DATABASE_URL`) and `npm run test:e2e` (with `PITCHRANK_E2E_DATABASE_URL`) both pass with 0 failures; counts in the Log. [suite]
- [ ] Every `Done when` of specs 60–79 is re-checked and every mismatch is logged. [static]
- [ ] The migration rehearsal on a throwaway copy keeps RIXON 26 current, completed and identically ranked; counts in the Log. [static]
- [ ] `INVENTORY.md` lists everything in `inventory/`; `PROGRESS.md` matches every spec's Status. [static]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
