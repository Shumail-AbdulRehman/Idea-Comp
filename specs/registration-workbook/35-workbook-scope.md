# Spec 35 — Workbook scope and visibility

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** —

## Goal

Deliver the workbook scope and visibility boundary for the RIXON 26 event.

## Scope

- Use the two registration and business-model sheets and join on Entry ID.
- Keep the approved interface structure and show all business details to authenticated judges.
- Display supplied contact data and original member notes on authenticated team profiles.
- Use the existing React, Express and PostgreSQL stack and the isolated Playwright harness.

## Explicit non-scope

- Implementation of contracts and storage → spec 36.

## Reuse first

- Existing design, API and scoring workflow.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Record workbook mapping, required fields and profile visibility. [static]

## Log

- **2026-12-02** — Recorded workbook mapping, manual fields, role visibility and the approved interface direction.
