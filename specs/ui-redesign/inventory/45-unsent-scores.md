# Unsent scores on this device

`apps/web/src/features/evaluation/unsent-scores.ts` stores partial score picks in browser local storage by competition, judge and team.

| Function | Use |
| --- | --- |
| `readUnsentScores(scope, criterionIds)` | Returns `{ picks, savedAt }` or `null`. Pass the current ballot's criterion IDs. Invalid or outdated records are removed. |
| `saveUnsentScores(scope, picks)` | Saves the criterion ID to score map with an ISO timestamp. |
| `clearUnsentScores(scope)` | Removes the record for one team. The scorecard can call it after submission succeeds. |
| `clearAllUnsentScores(judgeId)` | Removes that judge's records across competitions. The sign-out flow can call it for the signed-in judge. |

The scope is `{ competitionId, judgeId, teamId }`. Storage failures are handled silently. Only score picks and the save time are persisted.
