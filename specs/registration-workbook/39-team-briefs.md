# Spec 39 — Role-aware team profiles

**Status:** Done
**Depends on:** Spec 36
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `registration-workbook/inventory/39-team-briefs.md`, `../apps/web/src/features/team-profile/team-profile.tsx`, `../apps/web/src/features/teams/profile.tsx`
**Reuses:** `DESIGN-SYSTEM.md`, `../packages/contracts/src/registration.ts`

## Goal

Deliver the role-aware team profiles boundary for the RIXON 26 event.

## Scope

- Keep title, track, key metadata and the judge’s evaluation action immediately accessible.
- Render all registered business details in readable groups and support large responses.
- Render contact details and original member notes in both authenticated profiles.

## Explicit non-scope

- Integrated visual and role checks → spec 40.

## Reuse first

- Reuse the profile route and Stage Desk controls.

## Steps

1. Verify the applicable entry points and the workbook boundary.
2. Deliver this boundary and record proof for the behavior.

## Done when

- [x] Component tests cover profile details and role-appropriate disclosures. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Implemented scannable registration metadata and all eleven business-model fields in the shared team profile. Verified the evaluation action and role-appropriate contact presentation. Inspected the responsive profile at phone, tablet, and desktop sizes.

- **2026-12-02** — Reviewed the redesigned Stage Desk profile with a dark title panel, four section links, accessible contact links and a desktop reference column. Signed-in judge and organizer profiles show the supplied set of registration, business, and team-member details.
