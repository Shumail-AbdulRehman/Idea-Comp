# PitchRank implementation progress

| # | Spec | Status | Depends on | Model | Issue | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 00 | [Stack, product and design decision](00-stack-and-design.md) | Done | — | Heavy | — | Design approved |
| 01 | [Workspace and validation harness](01-workspace.md) | Done | Spec 00 | Light | — | See spec Log |
| 02 | [Stage Desk visual foundations](02-visual-foundations.md) | Done | Spec 01 | Heavy | — | See spec Log |
| 03 | [Shared workspace contracts](03-workspace-contracts.md) | Done | Spec 01 | Heavy | — | See spec Log |
| 04 | [Rank and privacy policy](04-ranking-policy.md) | Done | Spec 03 | Standard | — | See spec Log |
| 05 | [Judge Dashboard rehearsal surface](05-judge-dashboard.md) | Done | Spec 02, Spec 03 | Standard | — | See spec Log |
| 06 | [HTTP host and feature registration](06-api-host.md) | Done | Spec 01 | Heavy | — | See spec Log |
| 07 | [PostgreSQL data model and migrations](07-postgres-schema.md) | Done | Spec 03 | Heavy | — | See spec Log |
| 08 | [Session and role boundary](08-session-api.md) | Done | Spec 06, Spec 07 | Heavy | — | See spec Log |
| 09 | [Organizer presentation and lifecycle rules](09-session-control.md) | Done | Spec 08 | Heavy | — | See spec Log |
| 10 | [Competition configuration and roster API](10-event-configuration.md) | Done | Spec 08 | Standard | — | See spec Log |
| 11 | [Ballot revisions, submit and unlock](11-ballot-transactions.md) | Done | Spec 09 | Heavy | — | See spec Log |
| 12 | [Judge dashboard and team reads](12-judge-read-model.md) | Done | Spec 08 | Standard | — | See spec Log |
| 13 | [Standings and event progress API](13-standings-api.md) | Done | Spec 04, Spec 08 | Standard | — | See spec Log |
| 14 | [Seed and reset demonstration data](14-demo-fixture.md) | Done | Spec 04, Spec 07 | Standard | — | See spec Log |
| 15 | [Sign-in and session UI](15-sign-in.md) | Done | Spec 02, Spec 08 | Standard | — | See spec Log |
| 16 | [Authenticated live invalidation](16-live-invalidation.md) | Done | Spec 08 | Heavy | — | See spec Log |
| 17 | [Live Judge Dashboard wiring](17-dashboard-live.md) | Done | Spec 05, Spec 12, Spec 15, Spec 16 | Standard | — | See spec Log |
| 18 | [Participating teams and My evaluations](18-teams-ui.md) | Done | Spec 05, Spec 12, Spec 15 | Standard | — | See spec Log |
| 19 | [Scoring and confirmation experience](19-evaluation-ui.md) | Done | Spec 05, Spec 11, Spec 15 | Standard | — | See spec Log |
| 20 | [Live leaderboard and filters](20-leaderboard-ui.md) | Done | Spec 05, Spec 13, Spec 15, Spec 16 | Standard | — | See spec Log |
| 21 | [Organizer presentation control](21-presentation-ui.md) | Done | Spec 11, Spec 15, Spec 16 | Standard | — | See spec Log |
| 22 | [Organizer configuration screens](22-setup-ui.md) | Done | Spec 10, Spec 15 | Standard | — | See spec Log |
| 23 | [Local operation and demo walkthrough](23-local-operations.md) | Done | Spec 14, Spec 17, Spec 20, Spec 21, Spec 22 | Light | — | See spec Log |
| 24 | [End-to-end suite](24-e2e-suite.md) | Done | 01-23 | Heavy | — | See spec Log |
| 25 | [Verification pass](25-verification-pass.md) | Done | 00-24 | Heavy | — | See spec Log |

## Status legend

Not started · In progress · Blocked · Done

## Log

- **2026-12-02** — The user approved the Stage Desk preview. Implementation starts with the Judge Dashboard.

- **2026-12-02** — Local implementation completed specs 01–07. The development dashboard is running, the initial PostgreSQL migration applied, and 22 tests, lint, typecheck, build and dependency audit passed. Session and live API wiring remain in the open queue.

- **2026-12-02** — Completed specs 08–25. The only active rubric is the supplied RIXON 26 software scorecard. Standings and organizer workflows passed the isolated browser suite. Final release proof is in spec 25.
