# Spec 00 — Stack, product and design decision

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** `docs/planning/refined-plan.md`, `../DESIGN.md`

## Goal

Record the choices that every implementation unit inherits.

## Scope

- Use npm workspaces with Node, Vite, React, TypeScript, Tailwind and shadcn-style local primitives. Use Express and Prisma with PostgreSQL. Use PostgreSQL over browser-only storage because independent logged-in judges need transactional shared state.
- Use TanStack Query for server state and shared Zod contracts at the boundary. Keep draft input and view controls local. Use HTTP for reads and writes and Socket.IO for invalidation. Skip a second realtime data store.
- Use bcrypt and revocable JWT cookies for roles and sessions. Self-host Geist and use the approved Stage Desk direction. Pitch Ledger remains a design alternative.
- Choose Vitest and Testing Library for units and isolated Chromium for the single e2e suite. No Docker or hosted deployment requirement.

## Explicit non-scope

- Implement the workspace and toolchain → spec 01.

## Reuse first

- Review `docs/planning/refined-plan.md`, `../DESIGN.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] Record stack, storage, state, test and visual choices in this decision. [static]
- [x] Confirm the product brief, approved preview and architecture agree. [static]

## Log

- **2026-12-02** — Recorded the settled stack and explicit user approval for Stage Desk.
