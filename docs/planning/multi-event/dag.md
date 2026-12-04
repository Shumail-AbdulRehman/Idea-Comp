# Multi-event — dependency graph (2026-12-04)

Every edge is a consumption.

| Spec | Depends on | What it consumes |
| --- | --- | --- |
| 60 data model | 59 | The rules (current flag, highest score range) |
| 61 event/criteria contracts | 59 | The rules |
| 62 scoring contracts | 59 | The 1–10 range |
| 70 shell + danger button | 59 | The nav and banner rules |
| 63 event resolution | 60 | The current flag in the generated client |
| 71 organizer event context | 61, 70 | Event summary schema; new shell props |
| 77 scorecard scale | 62 | Criterion highest score in the ballot schema |
| 64 judge side | 62, 63 | Ranking maximum + ballot schema; current event + judge guard |
| 65 events API | 61, 63 | Events schemas; event lookup |
| 66 criteria API | 61, 63 | Criteria schemas; event lookup (63 brings 60) |
| 67 roster API | 63 | Event lookup |
| 68 results API | 62, 63 | Ranking maximum; event lookup |
| 72 events screen | 71 | Event hooks and mutations |
| 73 criteria screen | 71 | Event hooks, shell props (61 via 71) |
| 74 control room | 71 | Event hooks, `OrganizerShell` |
| 78 judge closed screen | 63 | `EVENT_NOT_CURRENT` |
| 69 retire slug | 64, 65, 67, 68 | Every caller of `currentCompetition` converted; events service for bootstrap |
| 75 rosters screen | 67, 71 | Event-scoped setup API + ballot counts; event hooks |
| 76 results screen | 68, 71 | `/results/:eventId`; event hooks |
| 79 e2e | 66, 69, 72–78 | Everything runnable |
| 80 verification | 59–79 | Everything |

Waves: W0 59 · W1 60 61 62 70 · W2 63 71 77 · W3 64 65 66 67 68 72 73 74 78 · W4 69 75 76 · W5 79 · W6 80. Critical path 59 → 60 → 63 → 67 → 75 → 79 → 80.
