# Judge panels + UX fixes

Events get panels of 1–20 judges (add during judging, remove only if unscored, results show average per judge), and the organizer screens get button-placement and UX fixes **in the current design** (the user rejected a new look). Rules: [spec 88](88-panel-and-ux-decisions.md). Read the [agent guide](AGENT-GUIDE.md), [architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md), [inventory](INVENTORY.md) and [tracker](PROGRESS.md).

| # | Spec | Wave |
| --- | --- | --- |
| 88 | [Decisions](88-panel-and-ux-decisions.md) | 0 |
| 89 | [Panel schema](89-panel-schema.md) | 1 |
| 90 | [Ranking average](90-ranking-average.md) | 1 |
| 92 | [Shell and page heads](92-shell-and-page-head.md) | 1 |
| 91 | [API rules](91-panel-api-rules.md) | 2 |
| 96 | [Judge standings](96-judge-standings.md) | 2 |
| 93 | [Judges and Teams](93-judges-and-teams-screens.md) | 3 |
| 94 | [Control room](94-control-room.md) | 3 |
| 95 | [Events and Results](95-events-and-results.md) | 3 |
| 97 | [Browser suite](97-e2e-suite.md) | 4 |
| 98 | [Verification pass](98-verification-pass.md) | 5 |

## Execution order

- W0: 88 (done) · W1: 89, 90, 92 · W2: 91, 96 · W3: 93, 94, 95 · W4: 97 · W5: 98

## Open questions

- None blocking. Defaults: a judge added mid-judging owes every active team's ballot; average shown to one decimal.

## Known gaps

- Deployment is done by the operator with the user's OK: backup, push to `main` (Netlify), then on the server `git pull`, `db:generate`, `db:migrate` (new check-constraint migration), `build`, restart `pitchrank-api`; confirm RIXON 26 results unchanged.
- Validator warnings for specs without GitHub issues and leaf screen files no later spec names are accepted, as in earlier sets.
