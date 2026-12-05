# Architecture — judge panels + UX fixes

Unchanged from [`../multi-event/ARCHITECTURE.md`](../multi-event/ARCHITECTURE.md) and [`../nav-redesign/ARCHITECTURE.md`](../nav-redesign/ARCHITECTURE.md), except:

- `JudgeAssignment.seat` is an internal order 1–20 (DB check constraint); screens never show it.
- Panel size is always the live count of an event's assignments; no code assumes 3.
- `PageHead` (`apps/web/src/shared/ui/page-head.tsx`) is the one page-title + primary-action block every organizer screen uses.
- Results rows carry `average` (total ÷ panel size, one decimal); ranking stays by total.

| Area | Owner |
| --- | --- |
| Schema + migration | 89 |
| Contracts (ranking, results, dashboard) | 90 |
| API (configuration, lifecycle, results, judge-read) | 91 |
| Shell + PageHead | 92 |
| Judges/Teams screen | 93 |
| Control room | 94 |
| Events + Results screens | 95 |
| Judge leaderboard | 96 |
| e2e | 97 |
