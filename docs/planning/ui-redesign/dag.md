# Dependency graph — UI redesign (2026-12-02)

| Spec | Depends on | What it consumes |
| --- | --- | --- |
| 43 tokens | 42 | the font decision |
| 44 primitives | 43 | the tokens |
| 45 unsent scores | 42 | the device-storage decision |
| 46 results API | 42 | the Results screen decision |
| 47–50, 52–55 screens | 44 | Button, Badge, Panel, Segmented, Toast |
| 50 scorecard | also 45 | the unsent-scores module |
| 51 leaderboard | 49 | `dashboard-query.ts` (presenter), and through it 44 |
| 56 results screen | 44, 46 | primitives and the results contract |
| 57 e2e | 47–56 | every screen |
| 58 verification | 42–57 | everything |

Critical path: 42 → 43 → 44 → 49 → 51 → 57 → 58 (7 waves, widest 9).
