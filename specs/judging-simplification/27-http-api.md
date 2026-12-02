# Spec 27 — HTTP API transport

**Status:** Done
**Depends on:** Spec 26
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/api/src/app/start.ts`, `../apps/api/src/app/host.ts`, `../vite.config.ts`, `judging-simplification/inventory/27-http-api.md`
**Reuses:** `../apps/api/src/app/host.ts`

## Goal

Serve the existing API over ordinary HTTP requests.

## Scope

- Remove Socket.IO from backend startup, the proxy and the application notification path. Retain session revocation in storage.
- Retire the socket transport module and its transport test. Preserve role-scoped response validation and endpoint behavior.
- Keep write responses transactional and preserve normal production serving and graceful shutdown.
- Verify that production route discovery excludes retired feature modules on an incremental rebuild.

## Explicit non-scope

- Client refresh strategy → spec 28.

## Reuse first

- Use the current host and feature descriptors to keep API endpoints and session boundaries stable.

## Steps

1. Remove realtime composition from the host and startup path.
2. Route normal reads and mutations through the same-origin HTTP API and Vite proxy.
3. Check the host and session tests for route registration, authentication and shutdown regressions.

## Done when

- [x] HTTP host and session tests pass with the socket transport absent. [unit]
- [x] The full Vitest suite passes. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Removed the API notification transport and proxy upgrade route. HTTP host and session tests passed. The clean lockfile contains no application socket transport packages.
