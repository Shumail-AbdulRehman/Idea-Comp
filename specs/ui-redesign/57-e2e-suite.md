# Spec 57 — Redesign browser suite

**Status:** Done
**Depends on:** Spec 47, Spec 48, Spec 49, Spec 50, Spec 51, Spec 52, Spec 53, Spec 54, Spec 55, Spec 56
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/redesign.spec.ts`, `../e2e/judging.spec.ts`, `../e2e/organizer.spec.ts`, `../e2e/fixtures.ts`, `../playwright.config.ts`, `ui-redesign/inventory/57-e2e-suite.md`
**Reuses:** `../e2e/fixtures.ts`, `../e2e/data.ts`

## Goal

Prove the redesigned flows end to end in Chromium against a disposable database, at the three approved sizes.

## Scope

| Flow | Proves |
| --- | --- |
| Sign-in error | A wrong password shows the ID-shape message; a correct judge lands on the desk |
| Desk | The stage panel shows the presenter with no timer; an owed team appears and links to its scorecard |
| Score by keyboard | Keys score and advance; Submit enables at 10; the confirmation lists picks; the ballot is final and read-only |
| Reload keeps picks | Picks survive a reload before submit and are gone after submit |
| Teams filter | Scored and To score filter; `/judge/evaluations` redirects to the Scored filter |
| Team brief | Opens from Teams; the action matches the ballot state |
| Leaderboard | Ties are labelled; awaiting reasons show; hidden scores stay hidden |
| Control room | Bring next on stage updates the judge desk within one refresh; close stays locked until complete |
| Close and results | Closing unlocks Results; the CSV downloads with one row per team; judges get 403 from the results endpoint |
| Status chip | Shows open during judging and closed after |
| Layout | Every screen at 1440 × 900, 1024 × 768 and 390 × 844 has no horizontal scroll; screenshots saved |

## Explicit non-scope

- The clean-install run of both suites → spec 58.

## Reuse first

- Use the existing fixtures, the disposable database setup and the seeded RIXON 26 rubric.

## Steps

1. Write one test per flow row.
2. Update existing browser assertions and shared sign-in locators for the approved navigation, copy and layout. Retain the existing workflow and authorization coverage.
3. Run the suite and save the screenshots under the ignored `output/ui-redesign/` directory. Record the path in the Log.

## Done when

- [x] `npm run test:e2e` passes with every flow above, and the count is in the Log. [e2e]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — Added ownership of the existing browser assertions and shared sign-in helper. The full browser command discovers these files, and their selectors target controls replaced by the redesign, including the former My evaluations tab and sign-in label. Fixture database safeguards and existing workflow coverage still apply.
- **2026-12-02** — Included Playwright configuration ownership to disable video, trace and automatic failure screenshots. The required layout captures remain explicit PNGs under `output/ui-redesign/`.

- **2026-12-02** — All 22 Chromium browser tests passed against the disposable PostgreSQL database, including 11 redesign flows and 11 existing regression tests. Ten screens passed horizontal-overflow checks and saved 30 PNGs at the three approved sizes under output/ui-redesign/e2e-layouts/. The browser fixture uses five teams, which changes roster counts and run-of-show proportions from the 20-team preview. The suite uses no video, trace or automatic failure screenshots. W5 is ready for the operator. W5 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
