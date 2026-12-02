# Spec 41 — Verification pass and local import

**Status:** Done
**Depends on:** 35-40
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../README.md`, `registration-workbook/INVENTORY.md`
**Reuses:** `../scripts/import-rixon-workbook.py`, `../apps/api/src/features/configuration/workbook-import.ts`, `../apps/api/prisma/schema.prisma`

## Goal

Deliver the verification pass and local import boundary for the RIXON 26 event.

## Scope

- Run clean install, typecheck, lint, build and both suites on disposable data.
- Review the responsive screenshots and verify that profile contacts require authenticated event access.
- Preview the supplied workbook and apply to the local Setup event once. Verify its roster and named judges.

## Explicit non-scope

- Workbook parser and transaction implementation → spec 37.

## Reuse first

- Reuse the local event config, release checks and read-only verification queries documented in ../README.md.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Both suites pass from clean, with counts recorded. [suite]
- [x] The local application serves the 20 verified team profiles. [static]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Clean install, typecheck, lint, build, 72 Vitest checks, two Python parser tests, and 10 Chromium flows passed. Applied the workbook to the empty live Setup event in one transaction. Verified 20 unique active teams, three judge assignments, zero score records, one workbook audit entry, and the ten official criteria. Authenticated API checks visited every judge profile. The organizer has source notes for member review. Thirteen workbook entries have membership counts to check.

- **2026-12-02** — Published the updated compiled app after typecheck, lint, build, 72 Vitest checks, two workbook parser checks and 11 Chromium flows passed. A signed-in browser verified that the live organizer renders all 20 teams and all three named judges and that the old Setup bookmarks redirect. Verified the full details of 20 judge profiles, including live contact links and section navigation.
