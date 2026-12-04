# Scorecard with per-criterion scales

- `apps/web/src/features/evaluation/evaluation.tsx` reads criterion maxima from the ballot, falls back to five for legacy payloads and passes the maxima to `readUnsentScores`. It reuses the radio group, keyboard scoring, running total, final submission dialog and read-only receipt.
- `apps/web/src/features/evaluation/evaluation.css` lays out the same score targets for each range. Scales above six use two rows on phones, and wide scales move below the description when the panel is narrow. Target height uses `--target` at every viewport.
- `apps/web/src/features/evaluation/evaluation.test.tsx` covers the legacy labels, numbered scales, keyboard bounds, totals, restored picks and per-criterion scores on confirmation and receipt.
