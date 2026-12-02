# Spec 46 inventory

| Thing | Path | Notes |
| --- | --- | --- |
| Final results contract | `packages/contracts/src/results.ts` | `resultsSchema` and `Results` describe the completed event, panel in seat order, per-judge and overall maximums, and ranked rows with a tie flag and seat-ordered `judgeTotals`. |
| Final results ranking | `packages/contracts/src/ranking.ts` | `rankResults` projects dense ranks and judge totals for teams with all submissions using the same ranking logic as `rankStandings`. |
| Organizer results endpoint | `apps/api/src/features/results/routes.ts` | `GET /api/results` validates the response, sends `Cache-Control: no-store`, and returns `409 RESULTS_NOT_READY` until judging closes. |
