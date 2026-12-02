# Spec 57 — Redesign browser suite

**Status:** Not started
**Depends on:** Spec 47, Spec 48, Spec 49, Spec 50, Spec 51, Spec 52, Spec 53, Spec 54, Spec 55, Spec 56
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/redesign.spec.ts`, `ui-redesign/inventory/57-e2e-suite.md`
**Reuses:** `../e2e/fixtures.ts`, `../e2e/data.ts`, `../playwright.config.ts`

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
2. Run the suite and save the screenshots outside the repo. Record the path in the Log.

## Done when

- [ ] `npm run test:e2e` passes with every flow above, and the count is in the Log. [e2e]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]

