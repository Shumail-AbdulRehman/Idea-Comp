# Spec 25 — Verification pass

**Status:** Done
**Depends on:** 00-24
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `specs/INVENTORY.md`
**Reuses:** `ARCHITECTURE.md`, `DESIGN-SYSTEM.md`

## Goal

Prove the release candidate from clean inputs and fold the implementation inventory.

## Scope

- Run a clean lockfile install, migration, typecheck, lint, build, units and end-to-end suite. Record the counts and prerequisites.
- Recheck each earlier acceptance criterion and all architecture invariants. Consume every declared output through a route, command or test.
- Fold inventory fragments into the central inventory, sweep duplicates and write evidence for any follow-up.

## Explicit non-scope

- Integrated browser harness and its tests → spec 24. Newly discovered product bugs get separate follow-up specs.

## Reuse first

- Review `ARCHITECTURE.md`, `DESIGN-SYSTEM.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] Clean npm install, PostgreSQL migration and deterministic test seed succeed. [static]
- [x] Run the entire unit and browser suites from clean and record numeric results. [suite]
- [x] All criteria and architecture invariants have evidence, and every inventory fragment is folded. [static]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Inventory fold inputs

Audit each of these outputs and consolidate reuse entries:

- `.gitignore`
- `package.json`
- `package-lock.json`
- `tsconfig.json`
- `eslint.config.js`
- `vite.config.ts`
- `vitest.config.ts`
- `apps/web/index.html`
- `apps/web/package.json`
- `apps/web/src/main.tsx`
- `apps/web/src/app/router.tsx`
- `apps/web/src/app/router.test.ts`
- `apps/web/src/shared/styles/`
- `apps/web/src/shared/ui/`
- `apps/web/public/fonts/`
- `apps/web/components.json`
- `packages/contracts/package.json`
- `packages/contracts/src/index.ts`
- `packages/contracts/src/dashboard.ts`
- `packages/contracts/src/dashboard.test.ts`
- `packages/contracts/src/ranking.ts`
- `packages/contracts/src/ranking.test.ts`
- `apps/web/src/features/dashboard/`
- `apps/api/package.json`
- `apps/api/tsconfig.json`
- `apps/api/src/app/`
- `apps/api/prisma/`
- `apps/api/prisma.config.ts`
- `apps/api/src/storage/`
- `apps/api/src/features/session/`
- `packages/contracts/src/session.ts`
- `apps/api/src/features/lifecycle/`
- `packages/contracts/src/lifecycle.ts`
- `apps/api/src/features/configuration/`
- `packages/contracts/src/configuration.ts`
- `packages/contracts/src/rubric.ts`
- `apps/api/src/features/ballot/`
- `packages/contracts/src/ballot.ts`
- `apps/api/src/features/judge-read/`
- `packages/contracts/src/teams.ts`
- `apps/api/src/features/standings/`
- `packages/contracts/src/standings.ts`
- `apps/api/src/features/demo/`
- `apps/web/src/features/session/`
- `apps/web/src/shared/http/`
- `apps/api/src/features/realtime/`
- `apps/web/src/shared/live/`
- `apps/web/src/features/dashboard-live/`
- `apps/web/src/features/teams/`
- `apps/web/src/features/evaluation/`
- `apps/web/src/features/leaderboard/`
- `apps/web/src/features/presentation/`
- `apps/web/src/features/organizer-setup/`
- `README.md`
- `.env.example`
- `scripts/local-check.mjs`
- `scripts/local-check.test.mjs`
- `playwright.config.ts`
- `e2e/`

## Log

- **2026-12-02** — Fresh lockfile install in an isolated workspace passed typecheck, lint, production build, migrations, all 58 unit and database tests and all seven Chromium flows. The npm audit reported zero known vulnerabilities. The production build served sign-in and healthy storage, and disabled demo discovery and login. Reviewed route boundaries, ownership and the single official RIXON 26 rubric. Folded the inventory into the shared registry.

- The API and React route descriptors intentionally share their respective export names. The duplicate-symbol review found those registration conventions. The color token check found no raw hex colors outside the token file in application CSS.
- Chromium screenshots were inspected at 1440 × 900, 1024 × 768 and 390 × 844. Captures are saved in the local `output/playwright/` directory.
