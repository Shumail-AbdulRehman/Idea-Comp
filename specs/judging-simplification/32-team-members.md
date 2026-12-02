# Spec 32 — Structured team members

**Status:** Done
**Depends on:** Spec 30
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/prisma/migrations/20261202010000_structured_team_members/migration.sql`, `../apps/api/prisma/schema.prisma`, `../apps/api/src/features/judge-read/team-profile.ts`, `../packages/contracts/src/teams.ts`, `../apps/web/src/features/organizer-setup/team-members.tsx`, `../apps/web/src/features/team-profile/team-profile.tsx`, `judging-simplification/inventory/32-team-members.md`
**Reuses:** `../apps/api/src/features/configuration/service.ts`, `../apps/web/src/features/organizer-setup/setup.tsx`, `DESIGN-SYSTEM.md#rosters-and-team-profiles`

## Goal

Save multiple members per team with a name, SAP ID, and email for each member.

## Scope

- Add repeatable member rows to the team editor in the approved setup layout.
- Define structured storage with a migration preserving legacy member names.
- Validate new member rows and return the contact details only to organizers through setup.
- Keep the names in the judge scorecard without exposing contact details.
- Support structured members in the roster CSV import and explain its format. Treat SAP IDs as text to preserve leading zeroes.
- Add read-only team profiles to the judge directory and organizer roster. Show project title, pitch number, description, organization, lead and members. Keep the pitch material limited to the project title and description, with SAP ID and email in the organizer profile.

## Explicit non-scope

- Integrated organizer and judge browser flows → spec 33.

## Reuse first

- Use the current team editor, setup contracts and team data row.

## Steps

1. Migrate the stored collection and provide a backward-compatible read representation.
2. Update team creation, editing, CSV validation and judge response projection.
3. Verify label, validation and privacy behavior.

## Done when

- [x] Team and setup tests prove multiple structured members, required fields, and name-only judge output. [unit]
- [x] The full Vitest suite passes. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Migrated team members to structured records. Checked legacy name preservation, CSV validation, SAP IDs with leading zeroes, multiple members, and separate organizer and judge profile projections in Chromium.
