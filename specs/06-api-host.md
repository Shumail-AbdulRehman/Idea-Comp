# Spec 06 — HTTP host and feature registration

**Status:** Done
**Depends on:** Spec 01
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/src/app/`, `specs/inventory/06-api-host.md`
**Reuses:** `ARCHITECTURE.md`

## Goal

Create the Express host, configuration and feature registration seam.

## Scope

- Provide validated environment, public health, JSON request bounds, stable error responses and graceful shutdown.
- Register typed feature route descriptors and pass explicit infrastructure into controllers. Provide a fail-closed authentication seam for spec 08.
- Serve compiled web assets and SPA fallback without swallowing API 404s. Keep the socket hosting seam separate so spec 16 can bind a transport.

## Explicit non-scope

- Database migrations and auth → spec 07 and spec 08.

## Reuse first

- Review `ARCHITECTURE.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] app/host.test.ts checks health, unknown API routes, safe errors and graceful separation of SPA fallback. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Express host and feature registration run locally. Three host tests passed for health, fail-closed authorization, invalid JSON, and SPA/404 separation. Live /api/health reported database ready. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
