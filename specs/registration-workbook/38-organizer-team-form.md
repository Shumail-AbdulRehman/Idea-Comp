# Spec 38 — Organizer team form

**Status:** Done
**Depends on:** Spec 36
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `registration-workbook/inventory/38-organizer-team-form.md`, `../apps/web/src/features/organizer-setup/setup.tsx`
**Reuses:** `../apps/web/src/features/organizer-setup/team-members.tsx`, `DESIGN-SYSTEM.md`

## Goal

Deliver the organizer team form boundary for the RIXON 26 event.

## Scope

- Present required fields in logical registration, team and business sections.
- Keep the request usable on phones, show validation near fields and make additional members conditional by headcount.
- Expose legacy member notes in the organizer workflow and preserve unmodified incomplete fields for imported teams.

## Explicit non-scope

- Judge and organizer profile reading surface → spec 39.

## Reuse first

- Reuse the Stage Desk forms, team editor and existing member rows.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Component tests cover new team fields, validation and legacy preservation. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Implemented a grouped registration, member, and business-model form. Verified required new entries, keyboard navigation, solo teams, multiple members, and organizer-only source notes and review cues. Nine focused organizer checks passed.

- **2026-12-02** — Polished the organizer roster with a primary add action, Entry ID and track search, result counts and review filtering. Removed standalone Setup navigation and pages. Canonical Teams and Judges paths replace old bookmarks.
