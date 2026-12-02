# Spec 58 — Verification pass

**Status:** Done
**Depends on:** 42-57
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `ui-redesign/INVENTORY.md`, `ui-redesign/inventory/58-verification-pass.md`
**Reuses:** `DESIGN-SYSTEM.md#tokens`, `../design/r2/v3/index.html`, `../e2e/fixtures.ts`

## Goal

Confirm that the whole redesign holds together from a clean install and matches the approved design.

## Scope

- Run a clean install, both suites and the build.
- Re-check every `Done when` in specs 43–57.
- Remove the legacy token aliases from `tokens.css` that no stylesheet reads any more. If any are still read, list the remaining readers in the Log. (Spec 43's file, edited only here, after every screen is done.)
- Sweep for duplication: no second button, badge, toast or segmented implementation, and no raw colour values in app code.
- Do a visual QA against `design/r2/v3` at 1440 × 900, 1024 × 768 and 390 × 844, for every screen and state. Fix spacing, type and responsive defects, or record them.
- Merge the `inventory/` fragments into INVENTORY.md.
- The sweep and the visual QA cover every file this set changed:
  - `../apps/web/src/shared/styles/tokens.css`
  - `../apps/web/src/shared/styles/globals.css`
  - `../apps/web/src/shared/styles/tokens.test.ts`
  - `../apps/web/public/fonts/`
  - `../apps/web/src/shared/ui/button.tsx`
  - `../apps/web/src/shared/ui/badge.tsx`
  - `../apps/web/src/shared/ui/panel.tsx`
  - `../apps/web/src/shared/ui/segmented.tsx`
  - `../apps/web/src/shared/ui/toast.tsx`
  - `../apps/web/src/shared/ui/ui.css`
  - `../apps/web/src/shared/ui/primitives.test.tsx`
  - `../apps/web/src/features/evaluation/unsent-scores.ts`
  - `../apps/web/src/features/evaluation/unsent-scores.test.ts`
  - `../packages/contracts/src/results.ts`
  - `../packages/contracts/src/results.test.ts`
  - `../packages/contracts/src/ranking.ts`
  - `../apps/api/src/features/results/routes.ts`
  - `../apps/api/src/features/results/results.test.ts`
  - `../apps/web/src/shared/ui/shell.tsx`
  - `../apps/web/src/shared/ui/shell.css`
  - `../apps/web/src/shared/ui/shell.test.tsx`
  - `../apps/web/src/features/session/judge-frame.tsx`
  - `../apps/web/src/features/presentation/organizer-frame.tsx`
  - `../apps/web/src/features/presentation/organizer-frame.test.tsx`
  - `../apps/web/src/features/session/sign-in.tsx`
  - `../apps/web/src/features/session/session.css`
  - `../apps/web/src/features/session/session.test.tsx`
  - `../apps/web/src/features/dashboard/dashboard.tsx`
  - `../apps/web/src/features/dashboard/dashboard.css`
  - `../apps/web/src/features/dashboard/dashboard.test.tsx`
  - `../apps/web/src/features/dashboard/dashboard.fixture.ts`
  - `../apps/web/src/features/dashboard/run-of-show.tsx`
  - `../apps/web/src/features/dashboard-live/route.tsx`
  - `../apps/web/src/features/dashboard-live/dashboard-query.ts`
  - `../apps/web/src/features/dashboard-live/dashboard-live.test.tsx`
  - `../apps/web/src/features/evaluation/evaluation.tsx`
  - `../apps/web/src/features/evaluation/evaluation.css`
  - `../apps/web/src/features/evaluation/evaluation.test.tsx`
  - `../apps/web/src/features/evaluation/route.tsx`
  - `../apps/web/src/features/leaderboard/leaderboard.tsx`
  - `../apps/web/src/features/leaderboard/leaderboard.css`
  - `../apps/web/src/features/leaderboard/leaderboard.test.tsx`
  - `../apps/web/src/features/leaderboard/route.tsx`
  - `../apps/web/src/features/teams/teams.tsx`
  - `../apps/web/src/features/teams/teams.css`
  - `../apps/web/src/features/teams/teams.test.tsx`
  - `../apps/web/src/features/teams/route.tsx`
  - `../apps/web/src/features/team-profile/team-profile.tsx`
  - `../apps/web/src/features/team-profile/team-profile.css`
  - `../apps/web/src/features/team-profile/team-profile.test.tsx`
  - `../apps/web/src/features/teams/profile.tsx`
  - `../apps/web/src/features/presentation/presentation.tsx`
  - `../apps/web/src/features/presentation/presentation.css`
  - `../apps/web/src/features/presentation/presentation.test.tsx`
  - `../apps/web/src/features/presentation/route.tsx`
  - `../apps/web/src/features/organizer-setup/setup.tsx`
  - `../apps/web/src/features/organizer-setup/setup.css`
  - `../apps/web/src/features/organizer-setup/setup.test.tsx`
  - `../apps/web/src/features/organizer-setup/team-members.tsx`
  - `../apps/web/src/features/organizer-setup/team-registration-fields.tsx`
  - `../apps/web/src/features/results/route.tsx`
  - `../apps/web/src/features/results/results.tsx`
  - `../apps/web/src/features/results/results.css`
  - `../apps/web/src/features/results/results-csv.ts`
  - `../apps/web/src/features/results/results.test.tsx`

## Explicit non-scope

- New behaviour of any kind → none: record any request as a new spec instead.

## Steps

1. Clean install, then both suites and the build.
2. Re-check the criteria. Do the alias cleanup, the sweep and the visual QA.
3. Merge the inventory. Update PROGRESS.md.

## Done when

- [x] After `npm ci`, `npm test` and `npm run test:e2e` both pass, with counts in the Log. [suite]
- [x] A search of `apps/web/src` finds no raw colour values outside `tokens.css`. [static]
- [x] Every `Done when` box in specs 43–57 is ticked, or has a Log note explaining it. [static]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — The in-place offline `npm ci` installed 490 locked packages. The final gate passed all 151 unit tests across 30 files, including the disposable PostgreSQL checks, and all 22 Chromium browser tests. Typecheck and lint completed with zero errors, and build passed. The browser startup retried successfully after Prisma's cache became writable.
- **2026-12-02** — Verified all 64 prior acceptance checks, merged the inventory, and found no raw colors outside `tokens.css`, duplicate shared primitives, or pitch clock. Removed 30 unread legacy aliases. `apps/web/src/shared/styles/globals.css` still reads `--stage-950`, `--blue-300`, `--primary`, `--sidebar-bg`, `--sidebar-text`, `--sidebar-current`, `--panel-radius`, `--button-radius`, `--muted`, `--error-text`, `--rail`, `--region`, and `--pad`.
- **2026-12-02** — Compared 118 live app PNGs with the approved prototype at 1440 × 900, 1024 × 768 and 390 × 844. The app passed all page-width checks, including the recaptured phone Scorecard and team editor after their CSS fixes. The browser suite saved 30 layout PNGs. See the [verification record](inventory/58-verification-pass.md) and [run report](../../docs/planning/ui-redesign/codex-run-report.md). W6 is ready for the operator.

