# Spec 30 — Organizer roster changes

**Status:** Done
**Depends on:** Spec 29
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/features/configuration/routes.ts`, `../packages/contracts/src/configuration.ts`, `../apps/web/src/features/organizer-setup/setup.tsx`, `judging-simplification/inventory/30-organizer-rosters.md`
**Reuses:** `../apps/api/src/features/configuration/service.ts`, `../apps/api/src/features/session/boundary.ts`, `DESIGN-SYSTEM.md#rosters-and-team-profiles`

## Goal

Let the organizer manage roster membership during Setup and judge sign-in access throughout the event.

## Scope

- Keep existing team creation and CSV workflow. Give each team and judge an explicit remove action with confirmation.
- Require a name and password for new judges. Generate the unique ID using the credential format from spec 29, including protection against collisions. Assign an open seat automatically and show the generated ID to the organizer for private distribution.
- Commit roster removal and session revocation safely. Keep the existing permission boundary and freeze rule for membership and order.
- Enable and disable judge access independently of assignment. Disabling revokes active sessions. After judging starts, keep submitted ballots, rank eligibility and panel denominator intact. Re-enabling restores the ability to sign in and complete outstanding evaluations.
- Use the approved Setup form panels with concise empty instructions and clear error states.

## Explicit non-scope

- Immutable evaluation controls → spec 31.
- Structured team members and profile presentation → spec 32.

## Reuse first

- Use setup schemas, serializable mutations, audit entries and the current Button and Panel components.

## Steps

1. Verify role, competition, account and setup constraints at the API.
2. Implement roster actions and account access changes using existing forms and confirmations.
3. Exercise the configuration contract, add/remove transitions and account access behavior.

## Done when

- [x] Configuration tests cover required judge fields, generated ID uniqueness and the setup freeze. [unit]
- [x] Server standings and close-gate logic keep the frozen panel when a judge is disabled. [static]
- [x] The full Vitest suite passes. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Verified team and judge management in Setup, unique generated judge IDs, frozen membership after start, session revocation on removal and disabled judge access with standings and completion counts preserved.
