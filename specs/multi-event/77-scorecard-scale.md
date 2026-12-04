# Spec 77 — Scorecard with each criterion's own scale

**Status:** Done
**Depends on:** Spec 62
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/evaluation/evaluation.tsx`, `../apps/web/src/features/evaluation/evaluation.css`, `../apps/web/src/features/evaluation/evaluation.test.tsx`, `multi-event/inventory/77-scorecard-scale.md`
**Reuses:** `../packages/contracts/src/ballot.ts` (spec 62), `../apps/web/src/features/evaluation/unsent-scores.ts`, `../ui-redesign/DESIGN-SYSTEM.md`

## Goal

Judges score each criterion from 1 to its own highest score. A 1–5 criterion looks exactly as today.

## Scope

- Read each criterion's highest score from the ballot (spec 62; 5 when absent).
- A 1–5 criterion keeps the five labelled targets (Poor … Excellent). Any other range shows numbered targets 1…N with no labels, wrapping onto two rows above 6 on phones; the touch targets stay `--target` high.
- Keyboard: digits 1–9 pick that score when it is in range; 0 picks 10 on a 1–10 criterion; out-of-range digits do nothing.
- The rating-scale legend shows the labels only when every criterion is 1–5; otherwise it reads "Score each criterion from 1 to its highest score."
- The running total's maximum is the sum of the highest scores (not count × 5). The confirmation and the read-only receipt show "n / N" per criterion.
- Unsent-scores storage keeps working; a stored pick above a criterion's range is dropped on load.

## Explicit non-scope

- Validating points on the server → spec 64.
- The judge desk and leaderboard maxima come from the API → spec 64.

## Reuse first

- Keep the existing picker, dock and confirmation; parameterise the scale, do not fork the component.

## Steps

1. Parameterise the scale, legend, keyboard and total.
2. Extend the tests; check a 1–10 criterion at 390 px.

## Done when

- [x] `npm test -- apps/web/src/features/evaluation/evaluation.test.tsx` passes: a 1–5 criterion shows the five labels; a 1–10 criterion shows ten numbered radios and no labels. [unit]
- [x] The same file: pressing 0 on a 1–10 criterion picks 10; pressing 7 on a 1–5 criterion picks nothing; the total reads "of 55" for nine 1–5 criteria and one 1–10. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused evaluation tests passed (10). At 1440 × 900, 1024 × 768 and 390 × 844, five-point captures matched the earlier app pixel for pixel and matched the established prototype layout. Mixed-scale captures used the same app with a ten-point criterion supplied by a Playwright response override pending spec 64. The target row reflows under the criterion at 1024 px and splits into two rows at 390 px. All six captures fit the viewport in `output/multi-event/77-scorecard/verified/`. The prototype covers the five-point scale.

- **2026-12-04** — The W2 gate passed with 226 unit tests, typecheck, lint and build.
