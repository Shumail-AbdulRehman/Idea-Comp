# Spec 15 — Sign-in and session UI

**Status:** Done
**Depends on:** Spec 02, Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `apps/web/src/features/session/`, `apps/web/src/shared/http/`, `specs/inventory/15-sign-in.md`
**Reuses:** `apps/web/src/shared/ui/`, `apps/api/src/features/session/`, `DESIGN-SYSTEM.md#components-and-states`

## Goal

Give judges and organizers access through the protected app entry.

## Scope

- Build a Stage Desk sign-in route with explicit labels, validation, generic login failure and keyboard focus. Wire demo role buttons only when server demo discovery is enabled.
- Use a shared authenticated HTTP helper with CSRF where required. Redirect signed-out users to sign in, and direct signed-in users to their permitted landing pages.
- Handle logout and revoked session without leaving protected data in shared browser query state.

## Explicit non-scope

- Dashboard live reads and cross-tab resource refresh → spec 17.

## Reuse first

- Review `apps/web/src/shared/ui/`, `apps/api/src/features/session/`, `DESIGN-SYSTEM.md#components-and-states` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] features/session/session.test.tsx checks token-free form fields, correct role redirect and disabled demo controls outside demo mode. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added sign-in with React Hook Form and Zod plus the same-origin request helper. Browser checks verify session reload, role routing and sign-out revocation.
