# Scorecard

| Thing | Path | Notes |
| --- | --- | --- |
| Evaluation form | `apps/web/src/features/evaluation/evaluation.tsx` | Keeps a keyboard-active criterion, jumps between rubric rows, stores picks by judge and team, reviews all scores, and renders the final read-only ballot. |
| Evaluation route | `apps/web/src/features/evaluation/route.tsx` | Composes the ballot, live presenter, and judge roster to find the next owed ballot. Reuses the ballot submission endpoint. |
| Scorecard styles | `apps/web/src/features/evaluation/evaluation.css` | Sticky desktop summary, 48 px score targets, responsive rubric, confirmation dialog, and fixed phone dock. |
