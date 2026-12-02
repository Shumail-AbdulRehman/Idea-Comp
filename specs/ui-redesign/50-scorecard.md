# Spec 50 — Scorecard

**Status:** Done
**Depends on:** Spec 44, Spec 45
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/evaluation/evaluation.tsx`, `../apps/web/src/features/evaluation/evaluation.css`, `../apps/web/src/features/evaluation/evaluation.test.tsx`, `../apps/web/src/features/evaluation/route.tsx`, `ui-redesign/inventory/50-scorecard.md`
**Reuses:** `../apps/web/src/features/evaluation/unsent-scores.ts`, `../packages/contracts/src/rubric.ts`, `../packages/contracts/src/teams.ts`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`, `DESIGN-SYSTEM.md#motion`

## Goal

Make scoring fast and hard to get wrong. Scoring works by keyboard or touch, the confirmation shows every pick, and the result is final.

## Scope

- **Layout**: a sticky side column with a back link, the team, the running total out of 50, "N of 10 criteria scored", a 10-cell criteria map (each cell jumps to its criterion), the reason line, and "Submit ballot". The main column has the rubric heading with the 1–5 scale legend, then one fieldset per criterion: number, title, description, and five 48 px targets.
- **Keys**: 1–5 score the active criterion, then move to the next unscored one and scroll it into view. Keys never fire while a text field or a dialog has focus.
- **Unsent picks**: restore them on open, save on every pick, and clear them after a successful submit (module from spec 45).
- **Submit**: disabled with "N criteria left to score" until all 10 are scored. The confirmation dialog lists all 10 picks and the total, and says submitting makes the scores final.
- **Submitted**: read-only targets, a green "Submitted at <local time>. This ballot is final." note, a toast, and a primary button to the next owed team ("Next: score <team>, pitch NN"). If nothing is owed, the button goes back to the desk.
- **Phones** (under 640 px): the side column moves above the criteria, and a fixed bottom dock shows the total, the count and Submit.
- There is no timer anywhere on this screen.

## Explicit non-scope

- The storage module itself → spec 45.
- The browser run-through of a full ballot → spec 57.

## Reuse first

- Keep the existing submit request, its confirmation and its finality rules. Use the native `dialog` and Toast from spec 44.

## Steps

1. Rebuild the layout and the side column.
2. Add key scoring with auto-advance and the device restore.
3. Rebuild the confirmation and the submitted state. Add the phone dock.
4. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/evaluation/evaluation.test.tsx` passes. It checks: key 4 scores the active criterion and advances; keys are ignored while the dialog is open; Submit is disabled with the remaining count; the confirmation lists 10 picks and the total; picks are restored from storage and cleared after submit; the submitted state is read-only and links to the next owed team; there is no timer text. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Six focused tests passed after narrowing indexed fixture values for TypeScript. Empty, partial, confirmation and submitted states were checked at all three sizes. The phone shows the remaining-count reason and keeps the next action in the dock. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
