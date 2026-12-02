# Spec 37 — Workbook parsing and setup import

**Status:** Done
**Depends on:** Spec 36
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `registration-workbook/inventory/37-workbook-import.md`, `../scripts/import-rixon-workbook.py`, `../apps/api/src/features/configuration/workbook-import.ts`
**Reuses:** `../packages/contracts/src/registration.ts`

## Goal

Deliver the workbook parsing and setup import boundary for the RIXON 26 event.

## Scope

- Validate both sheets, the ID join and the shared title and track values.
- Preserve supplied additional member notes and verified partial data. Report a count-only preview and make application explicit.
- Insert the joined teams atomically during Setup, preserve any existing event records and reject ambiguous reimports.

## Explicit non-scope

- Activating the checked workbook in the local event → spec 41.

## Reuse first

- Reuse the event and roster persistence boundary and existing Python runtime.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Importer checks prove the one-to-one join, preservation and safe reruns. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Verified the two-sheet join for the supplied workbook and exercised apply, exact-repeat no-op, conflict protection, and the Setup gate on disposable PostgreSQL. Two parser tests and four importer tests passed. The original notes are retained for organizer review.
