# 19 — Judge leaderboard

- `features/leaderboard/leaderboard.tsx` lists ranked teams on a common score scale and teams waiting for ballots with the current judge's permitted action.
- The route uses the existing standings contract and the board `PageState` skeleton. Pending and hidden scores remain outside the visible UI.
