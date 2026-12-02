# Spec 34 — Verification pass

**Status:** Done
**Depends on:** 26-33
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../README.md`, `judging-simplification/INVENTORY.md`
**Reuses:** `../README.md`, `../package-lock.json`, `../.env.example`, `../apps/api/prisma/schema.prisma`, `../apps/web/src/shared/http/refresh.ts`, `../packages/contracts/src/teams.ts`, `../apps/api/src/features/judge-read/team-profile.ts`

## Goal

Verify the release candidate and document the operating flow.

## Scope

- Run both whole suites with PostgreSQL after a clean build. Review app source, dependency tree and public endpoints for retired features.
- Inspect and capture the affected interface at 1440 × 900, 1024 × 768 and 390 × 844. Fix issues tied to the revised workflow and repeat the affected viewports.
- Document organizer bootstrap, empty runtime data, roster actions, member CSV, HTTP refresh and submission finality. Record suite evidence and fold reusable entry points into the inventory.

## Explicit non-scope

- Test harness and browser cases → spec 33.

## Reuse first

- Use the repository test scripts, Playwright and the existing project README.

## Steps

1. Build from a clean dependency and generated-client state. Check all previous acceptance criteria against the result.
2. Run the Vitest and Playwright suites against their intended databases and review visual quality at the required sizes.
3. Sweep for obsolete references and duplicate components. Record any fixes in the log and retain screenshots and suite output.

## Done when

- [x] Both suites pass and their results are recorded. [suite]
- [x] Visual findings and captures at all three sizes are recorded. [static]
- [x] The operator README describes the empty setup path and the verification record shows fixtures were isolated. [static]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — A clean npm install passed typecheck, lint, build, all 60 Vitest checks and all nine Chromium flows. PostgreSQL migrations, credential sign-in and the absence of demo and socket endpoints were verified against the local compiled app. The dependency audit reported zero known vulnerabilities. The visual review inspected six surfaces at 1440 × 900, 1024 × 768 and 390 × 844, recorded 18 screenshots, verified horizontal fit, and improved the mobile form grouping and scorecard progress styling. The live event contains only the supplied judges, organizer and official rubric before team entry.
