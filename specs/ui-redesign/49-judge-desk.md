# Spec 49 — Judge desk

**Status:** Done
**Depends on:** Spec 44
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/dashboard/dashboard.tsx`, `../apps/web/src/features/dashboard/dashboard.css`, `../apps/web/src/features/dashboard/dashboard.test.tsx`, `../apps/web/src/features/dashboard/dashboard.fixture.ts`, `../apps/web/src/features/dashboard/run-of-show.tsx`, `../apps/web/src/features/dashboard-live/route.tsx`, `../apps/web/src/features/dashboard-live/dashboard-query.ts`, `../apps/web/src/features/dashboard-live/dashboard-live.test.tsx`, `ui-redesign/inventory/49-judge-desk.md`
**Reuses:** `../packages/contracts/src/dashboard.ts`, `../packages/contracts/src/teams.ts`, `../apps/web/src/shared/http/refresh.ts`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

Rebuild the judge's home as the approved desk. A judge sees at a glance who is on stage, what they owe, and what is next.

## Scope

- **Stage panel**: the on-air cue "On stage · Pitch N of M", the team name, the project line, the live button "Score this pitch" and a ghost "Team brief" button. There is no timer. When this judge has already submitted for the presenter, the button becomes "View your ballot".
- **Stage clear** (no presenter): the panel says nobody is on stage and points to the next team.
- **Run of show**: one slice per team, built from the judge teams read model and the presenter. Scored, owed (pitched before the presenter but not submitted), on stage and later slices, each a link to that team. Add a legend and the count "N of M scored by you". On phones it starts scrolled to the current slice.
- **Owed ballots card**: shown only when something is owed, as "You still owe N ballot(s)" with a "Score now" link per team.
- **Up next**: the next three teams from `upcoming`, plus an "All teams" link.
- **Your recent ballots**: team, sent time in local time, and score out of 50, from `recent`.
- Move the dashboard query key and fetcher into `dashboard-query.ts`, so the leaderboard can reuse them. Keep the refresh policy.
- Loading and error states use `ReadingState` as they do now.

## Explicit non-scope

- The shell and tabs → spec 47.
- The scorecard → spec 50.

## Reuse first

- Use Button, Badge and Panel from spec 44. Use the existing refresh policy.

## Steps

1. Extract `dashboard-query.ts`. Add the teams read for the run of show.
2. Build the stage panel, run of show, owed card, up next and recent ballots.
3. Update the fixture and the tests.

## Done when

- [x] `npm test -- apps/web/src/features/dashboard/dashboard.test.tsx` passes. It checks the stage panel with no timer text, owed teams shown in amber with a working link, the stage-clear state, "View your ballot" after submission, and that the recent sent times are formatted. [unit]
- [x] `npm test -- apps/web/src/features/dashboard-live/dashboard-live.test.tsx` passes using the extracted query module. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Nine focused tests passed across two files and both Desk states passed Playwright review at all three sizes. `dashboardQuery(userId)` is ready for W4. The W3 integration gate is pending.

- **2026-12-02** — Nine focused tests passed across two files. Active and clear Desk states were checked at all three sizes. The API returns up to three recent ballots and supplies no historical pitch marker when the stage is clear. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
