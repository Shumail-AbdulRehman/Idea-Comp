# Spec 29 — Credential-only sign-in

**Status:** Done
**Depends on:** Spec 27
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/session/sign-in.tsx`, `../apps/api/src/features/session/boundary.ts`, `../.env.example`, `judging-simplification/inventory/29-credential-sign-in.md`
**Reuses:** `../apps/api/src/features/session/service.ts`, `../apps/api/src/features/configuration/bootstrap.ts`, `DESIGN-SYSTEM.md#form-and-confirmation`

## Goal

Authenticate organizers with email and judges with generated IDs. Verify a password for every account.

## Scope

- Remove the quick account choices, development rehearsal route, demo session endpoint and runtime demo reset/seed controls.
- Accept generated judge IDs in the sign-in form and normalize the identifier at the role-specific lookup. The ID starts with `PR-` and includes twelve hexadecimal digits.
- Migrate existing real judge accounts to generated IDs and preserve their password hashes. Keep the organizer's email path.
- Reject retired demo identities and sessions. Use the existing organizer provisioning command to create the organizer, official rubric and empty rosters. Preserve existing data in a separate database when changing the active local instance.
- Keep browser fixture accounts in the isolated browser test harness using its normal credential path.

## Explicit non-scope

- Organizer account and roster management → spec 30. Browser fixture overhaul → spec 33.

## Reuse first

- Reuse the existing sign-in form, session schema, session revocation and organizer bootstrap process.
- Follow the operator provisioning path described in `../README.md`.

## Steps

1. Inspect session routes, organizer provisioning and startup configuration.
2. Reduce sign-in to one identifier and password form. Set the identifier label for both account types and remove public demo registration, settings and setup commands.
3. Verify the credential/session path and confirm old demo entry points return unavailable.

## Done when

- [x] Session and sign-in tests prove organizer email, judge ID, role redirect and the absence of demo entry points. [unit]
- [x] The full Vitest suite passes. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Removed runtime demo routes and presets. Judges sign in with an assigned ID and password. Organizers sign in with email and password. Verified visual sign-in, role-specific sessions, retired routes and existing real judge ID migration. The three supplied judge accounts were provisioned and their logins verified in the local event.
