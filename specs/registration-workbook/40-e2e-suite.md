# Spec 40 — Integrated browser suite

**Status:** Done
**Depends on:** Spec 37, Spec 38, Spec 39
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/`
**Reuses:** `../playwright.config.ts`, `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/team-profile/team-profile.tsx`

## Goal

Deliver the integrated browser suite boundary for the RIXON 26 event.

## Scope

- Use a disposable registered team fixture to verify manual creation, profile navigation, authenticated contact access, and scorecard privacy.
- Exercise required fields and the solo and multiple-member cases through the existing event flows.
- Capture updated form and profile surfaces at the three approved viewport sizes.

## Explicit non-scope

- Live workbook import and final verification → spec 41.

## Reuse first

- Use the existing Chromium harness and separate testing database described in ../README.md.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Browser suite passes with the new registration workflow. [e2e]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Ten Chromium flows passed against fresh disposable PostgreSQL. Verified required fields and headcounts, duplicate Entry IDs, saved organizer and judge profiles, and API masking of member contact data and source notes. Captured synthetic browser screenshots at 1440 × 900, 1024 × 768 and 390 × 844.

- **2026-12-02** — The follow-up Chromium suite passed all 11 flows, including legacy organizer routes, reload recovery, roster search, profiles with contact information, and scorecard privacy. Reviewed synthetic screenshots at desktop, tablet and mobile widths.
