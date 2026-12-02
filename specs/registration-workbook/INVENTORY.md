# Workbook reuse inventory

Reuse the organizer setup DTO, team members editor, judge team profile, shared request helper and existing PostgreSQL migrations. See the [revision inventory](../judging-simplification/INVENTORY.md).

## Required registration

- `packages/contracts/src/registration.ts` defines required workbook fields and the public registration projection.
- `packages/contracts/src/configuration.ts` distinguishes newly registered teams from legacy reads and edits.
- `apps/api/src/features/judge-read/team-profile.ts` projects authenticated judge data.

## Workbook import

- `scripts/import-rixon-workbook.py` reads the two worksheets and passes validated rows through standard input.
- `apps/api/src/features/configuration/workbook-import.ts` validates the mapped records and applies the roster atomically in Setup.

## Organizer team form

- `apps/web/src/features/organizer-setup/setup.tsx` coordinates form sections, field feedback and the member-review cue.
- `apps/web/src/features/organizer-setup/team-members.tsx` provides repeatable member fields and original note disclosure.

## Team profiles

- `apps/web/src/features/team-profile/team-profile.tsx` is the shared profile and business brief surface.
- `apps/web/src/features/teams/profile.tsx` uses the judge profile request and exposes the evaluation action.
