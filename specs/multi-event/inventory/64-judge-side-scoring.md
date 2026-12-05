# Spec 64 inventory — Judge-side scoring

| Item | Path | Use |
| --- | --- | --- |
| Ballot reads and submissions | `apps/api/src/features/ballot/routes.ts` | Resolve the current event, require a judge assignment, and include each active criterion's `maxPoints` in both responses. |
| Ballot validation | `apps/api/src/features/ballot/service.ts` | Require one integer score per active criterion within its range. Use `INVALID_SCORE` for out-of-range or fractional points. |
| Judge dashboard, team list and team detail | `apps/api/src/features/judge-read/routes.ts`, `service.ts` | Read from the current event and show the active rubric's total possible points on the dashboard. |
| Standings | `apps/api/src/features/standings/routes.ts` | Rank active teams using the current event's rubric maximum and panel size. |
| Route tests | `apps/api/src/features/ballot/ballot.test.ts`, `apps/api/src/features/judge-read/judge-read.test.ts` | Exercise mixed scoring ranges, inactive teams, ranking percentages and all six judge endpoints' current-event guard. |
