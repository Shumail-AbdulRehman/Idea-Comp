# Spec 18 — Scorecard restyle and phone dock

**Status:** Done
**Depends on:** Spec 08
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/evaluation/evaluation.tsx`, `../apps/web/src/features/evaluation/evaluation.css`, `../apps/web/src/features/evaluation/evaluation.test.tsx`, `../apps/web/src/features/evaluation/route.tsx`, `ux-overhaul/inventory/18-scorecard.md`
**Reuses:** `../design/r5/v3/index.html`, `../apps/web/src/features/evaluation/unsent-scores.ts`, `../apps/web/src/shared/ui/dialog.tsx`

## Goal

Decision 4: same scorecard, restyled to r5 (prototype `#/j/score/t13`), with a bottom dock on phones.

## Scope

- **Keep:** layout (summary left, criteria right), score buttons 1…highest score per criterion, keys 1–max on the highlighted criterion, unsent scores kept on the device, review then submit, read-only submitted view with time.
- **Restyle:** summary (back link "Desk", on-stage line, team h1, project, total "N / max" in display type, "N of M criteria scored", criterion grid with set/current states, primary "Review and submit" or "Submit ballot · N left" disabled, lock line "Saved on this device until you submit. Submitted ballots are final."). Current criterion: grey row and an ink number chip (**no coloured side bar**). Rubric head with the scale legend from the event's labels.
- **Phones (≤640px):** summary collapses to back link + team; a fixed bottom dock shows the total, "N of M scored" and the submit button; page bottom padding so the last criterion is reachable.
- Review dialog moves to the spec 03 `Dialog` (title "Submit <team>?", every criterion's score, total, Keep editing / Submit ballot); after submit, toast "Ballot submitted" and return to the desk as today.
- Route uses `PageState` with the `score` skeleton.

## Explicit non-scope

- Ballot rules or API → unchanged (spec 00 rule 11).

## Reuse first

- `unsent-scores.ts`; existing ballot API calls.

## Steps

1. Restyle; add the dock; move the dialog.
2. Tests. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/evaluation/evaluation.test.tsx` passes: key 3 scores the highlighted criterion and moves on; submit disabled until all are scored; review dialog lists every score and submits once; dock renders the total; submitted ballot is read only. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Focused 11/11 and full suite 381/381. Typecheck, lint and build passed.

| Finding | Fix |
| --- | --- |
| The highlighted criterion had a heavy vertical rule. | A grey row and ink number chip identify the current criterion. |
| A busy phone summary duplicated the bottom totals. | The phone header keeps the Desk link and team name. The fixed dock shows total and count, with page padding after the final input. |
| The earlier review was a feature-local native dialog. | Review now uses the shared dialog and keeps failed submissions in place for retry. |
| Compared the approved scorecard at three widths. | Captures in output/ux-overhaul/18/ have no horizontal page overflow. Private remarks remain available under the rubric. |
