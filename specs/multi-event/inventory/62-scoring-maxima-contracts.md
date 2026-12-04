# Per-criterion scoring contracts

| Item | Path | Use |
| --- | --- | --- |
| Ballot score and criterion maximum | `packages/contracts/src/ballot.ts` | `ballotWrite` and `ballotSchema` accept integer points from 1 to 10. The ballot response parser defaults a missing criterion `maxPoints` to 5. The API checks each submission against its criterion's maximum. |
| Ranking with a rubric maximum | `packages/contracts/src/ranking.ts` | `rankStandings` and `rankResults` take the sum of the active criteria's highest scores as an optional final argument. The panel size scales it to a team maximum for percentages. Existing calls keep the 5-point scale. |
| Unsent scores | `apps/web/src/features/evaluation/unsent-scores.ts` | `saveUnsentScores` accepts integer picks from 1 to 10. `readUnsentScores` takes an optional `ReadonlyMap<string, number>` of criterion maximums and filters out picks above those limits. Legacy reads still validate the entire draft against the 5-point scale. |
