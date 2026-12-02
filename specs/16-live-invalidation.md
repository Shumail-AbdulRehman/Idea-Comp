# Spec 16 — Authenticated live invalidation

**Status:** Done
**Depends on:** Spec 08
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `apps/api/src/features/realtime/`, `apps/web/src/shared/live/`, `specs/inventory/16-live-invalidation.md`
**Reuses:** `apps/api/src/app/`, `apps/api/src/features/session/`

## Goal

Notify connected clients when committed data changes and resynchronize on reconnect.

## Scope

- Authenticate connections via session checks and scope audiences by active competition and role. Reject invalid origin or session.
- Send only resource identifiers and versions after commit. Exclude ballot scores, private remarks and unauthorized records. Disconnect revoked clients.
- Use a shared frontend connection owner with invalidation callbacks and reconnect refresh, debounced to avoid redundant reads. Surface connected or disconnected status accurately.

## Explicit non-scope

- Consuming live updates on the dashboard → spec 17.

## Reuse first

- Review `apps/api/src/app/`, `apps/api/src/features/session/` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] The Socket.IO server test exercises role-scoped broadcasts and revoked sessions. The client test exercises reconnection with a transport double. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Socket.IO validates the session and competition before subscribing and sends resource-only invalidations after commit. Tests verify room isolation, session revocation and reconnect refresh.
