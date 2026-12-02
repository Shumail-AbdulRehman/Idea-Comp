# Spec 53 — Team brief

**Status:** Done
**Depends on:** Spec 44
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/team-profile/team-profile.tsx`, `../apps/web/src/features/team-profile/team-profile.css`, `../apps/web/src/features/team-profile/team-profile.test.tsx`, `../apps/web/src/features/teams/profile.tsx`, `ui-redesign/inventory/53-team-brief.md`
**Reuses:** `../apps/api/src/features/judge-read/team-profile.ts`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#typography`

## Goal

Make a team's brief readable in the seconds before a pitch, with the score action always in reach.

## Scope

- **Header**: a back link to Teams, the on-stage cue when the team is presenting, the name in display type, the project line, the facts (track, team size, entry ID) and the primary action ("Score this pitch", or "View your ballot" once submitted).
- **Body**: a sticky section index on the left (Problem and solution, Customers and market, Revenue and competition, Team) that marks the section in view. The brief sections sit in the middle with labelled fields at a readable measure. The members card on the right shows the lead first, then each member with contact links. A missing email shows a warn badge, "Email missing".
- Keep the existing role rules for contact details exactly as they are.
- Under 1100 px the members card moves below the brief. Under 640 px the index is hidden and the action stays at the top.

## Explicit non-scope

- The organizer team form → spec 55.

## Reuse first

- Keep the profile data shape and its masking unchanged.

## Steps

1. Rebuild the header, index, sections and members card.
2. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/team-profile/team-profile.test.tsx` passes. It checks the action label for each ballot state, the section index links, the "Email missing" badge, and that masked contacts stay masked. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Seven focused tests passed. Both ballot states were checked at all three sizes. Tablet keeps the index and moves the roster below the brief. Phones keep the Teams back link. Existing authorized contact details and scorecard masking were preserved. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
