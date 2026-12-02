# Spec 08 — Session and role boundary

**Status:** Done
**Depends on:** Spec 06, Spec 07
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/api/src/features/session/`, `packages/contracts/src/session.ts`, `specs/inventory/08-session-api.md`
**Reuses:** `ARCHITECTURE.md`, `apps/api/src/app/`, `apps/api/src/storage/`

## Goal

Authenticate judges and organizers with revocable sessions and competition access.

## Scope

- Validate normalized credentials, use bcrypt, rate-limit repeated failures and emit non-enumerating errors.
- Give login a signed HTTP-only cookie with Secure in production, SameSite and expiration. Validate the backing session and account status on every protected request and socket authorization.
- Enforce origin/CSRF checks on mutations. Restrict role and active judge assignment per request. Gate demo entry server-side. Revoke sessions on logout, password reset or inactive account.

## Explicit non-scope

- Sign-in page and event start rules → spec 15 and spec 09.

## Reuse first

- Review `ARCHITECTURE.md`, `apps/api/src/app/`, `apps/api/src/storage/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] session/session.test.ts covers successful login, bad credentials, stale or revoked tokens, CSRF failure and role rejection. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Session service uses bcrypt, a revocable JWT cookie, origin/CSRF checks, rate limits and active role verification. HTTP tests prove redacted credentials, cookie attributes, assignment protection and revocation.
