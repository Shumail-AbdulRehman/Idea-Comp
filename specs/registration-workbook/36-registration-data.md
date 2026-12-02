# Spec 36 — Registration storage and role projections

**Status:** Done
**Depends on:** Spec 35
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `registration-workbook/inventory/36-registration-data.md`, `../packages/contracts/src/registration.ts`, `../apps/api/prisma/schema.prisma`, `../apps/api/src/features/judge-read/team-profile.ts`
**Reuses:** `../packages/contracts/src/configuration.ts`, `../apps/api/src/features/configuration/routes.ts`

## Goal

Deliver the registration storage and role projections boundary for the RIXON 26 event.

## Scope

- Store registration and business sections and enforce registration ID uniqueness per competition.
- Require complete fields and an accurate member count for new manual teams. Allow edits to existing teams with partial historical details.
- Send full team detail to the authenticated organizer and assigned-judge profile views. Scope judge registration contacts to the team detail route.

## Explicit non-scope

- Workbook parsing and application → spec 37.

## Reuse first

- Reuse setup validation, team profile and Prisma transactions.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Contract and API tests cover required fields, membership counts and role projection. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Added all workbook fields to the registered-team boundary and event-scoped uniqueness for Entry ID. Verified required values, exact member counts, and separate judge/organizer API projections.

- **2026-12-02** — The assigned-judge team detail route now returns all supplied workbook fields. The smaller roster and scorecard payloads keep their existing projections. Read DTOs ignore added fields and invalid responses use the shared reload message.
