# Spec 51 inventory

| Thing | Path | Notes |
| --- | --- | --- |
| Judge leaderboard | `apps/web/src/features/leaderboard/leaderboard.tsx` | Provisional standings, ballot meter, segmented filters, team and pitch search, fixed-scale rank bars, ties, and awaiting-ballot reasons. Score values come from visible standings entries. |
| Responsive standings | `apps/web/src/features/leaderboard/leaderboard.css` | Token-based layouts, shared bar scale, compact awaiting cards, and judge score disclosures on narrow screens. |
| Leaderboard route | `apps/web/src/features/leaderboard/route.tsx` | Reuses judge-scoped standings polling and the shared dashboard query for the current presenter. |
