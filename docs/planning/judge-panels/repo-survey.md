# Repo survey — fixed three-judge panel (2026-12-05, branch judge-panels from main 6 commits after multi-event)

The panel size 3 is hard-coded in:

- DB: `JudgeAssignment.seat` with `CHECK (seat BETWEEN 1 AND 3)` (migration `20261202000000_initial`, constraint `JudgeAssignment_seat_range`) and unique `(competitionId, seat)`.
- API: `configuration/routes.ts:152-159` picks a free seat from `[1,2,3]`, error `PANEL_FULL`; `lifecycle/service.ts:40-46` requires `judges.length === 3` to open and to close judging.
- Ranking (`packages/contracts/src/ranking.ts`) is already generic over `judgeIds` (sum of per-judge totals; maximum = judges × per-judge max).
- Web: `presentation/presentation.tsx:21` `judgeCount = 3`; `leaderboard/leaderboard.tsx:14` `panelSize = 3` and copy "all three judges"; `organizer-setup/setup.tsx` seat cards `[1,2,3]`, `data.judges.length < 3`, copy "first of three seats"; judge-read already sends `panelSize`.
- Contracts carry `seat` in lifecycle, results, configuration, standings payloads.
