# Spec 28 — HTTP query refresh

**Status:** Done
**Depends on:** Spec 27
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/dashboard-live/route.tsx`, `../apps/web/src/features/leaderboard/route.tsx`, `../apps/web/src/shared/http/refresh.ts`, `../package-lock.json`, `judging-simplification/inventory/28-http-refresh.md`
**Reuses:** `../apps/web/src/shared/http/client.ts`, `../apps/api/src/app/host.ts`, `DESIGN-SYSTEM.md#status-and-refresh`

## Goal

Keep judging and presentation data fresh through authenticated HTTP reads.

## Scope

- Refresh visible overview, team, standings and presentation queries roughly every four seconds using TanStack Query. Use focus and reconnect to catch missed updates.
- Preserve in-progress evaluation input through a background read failure. Keep local mutation cache updates. Remove the socket connection indicator, shared live source and unused workspace dependencies.
- Use the existing Stage Desk shell, tables and status styles.

## Explicit non-scope

- One-way submission messaging → spec 31.

## Reuse first

- Use the request helper and current query keys so responses stay scoped to the current account.

## Steps

1. Update each event view's authorized query to use shared HTTP refresh options.
2. Retain query invalidation after successful writes and remove obsolete connection state.
3. Verify presenter updates and retry UI through the dashboard resource test.

## Done when

- [x] Dashboard tests prove an updated presenter is fetched again and the failure retry remains usable. [unit]
- [x] The shared interval options pause background polling when the tab is hidden. [static]
- [x] The full Vitest suite passes. [unit]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — Configured four-second HTTP refresh for visible event views and immediate reads on focus and reconnect. Targeted judge tests and two independent Chromium judge sessions verified stage updates.
