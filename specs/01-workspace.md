# Spec 01 — Workspace and validation harness

**Status:** Done
**Depends on:** Spec 00
**Model:** Light — `claude-haiku-5-5` · `gpt-6-luna` · `gemini-3.5-flash-lite`
**Issue:** —
**Owns:** `.gitignore`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`, `vite.config.ts`, `vitest.config.ts`, `apps/web/index.html`, `apps/web/package.json`, `apps/web/src/main.tsx`, `apps/web/src/app/router.tsx`, `apps/web/src/app/router.test.ts`, `specs/inventory/01-workspace.md`
**Reuses:** `ARCHITECTURE.md`

## Goal

Make the React workspace runnable and register routes without a shared feature map.

## Scope

- Create root npm commands for development, build, typechecking, lint and tests, and reserve apps and packages workspaces.
- Give Vite a predictable app root and a production output path. Retain browser routing and compose feature route descriptors.
- Install TypeScript, React, React Router, Vite, ESLint, Tailwind, Vitest, jsdom and Testing Library. Wire the styling plugin. Handle unknown or unimplemented routes with an honest recovery view.

## Explicit non-scope

- Shared tokens and dashboard presentation → spec 02 and spec 05.

## Reuse first

- Review `ARCHITECTURE.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] router.test.ts proves stable route assembly and unmatched-path recovery. [unit]
- [x] `npm test` passes with all earlier unit tests. [unit]
- [x] Write the owned inventory fragment with actual symbols, paths and reuse points. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Created and installed the npm workspace, Vite application and route discovery. Two route tests passed. Fresh lockfile install, lint, typecheck and build completed. The final suite passed 22 tests with PostgreSQL enabled. No GitHub issue exists in this local workspace.
