# PitchRank implementation specs

[Progress tracker](PROGRESS.md) · [Architecture](ARCHITECTURE.md) · [Visual system](DESIGN-SYSTEM.md) · [Inventory](INVENTORY.md) · [Agent guide](AGENT-GUIDE.md)

The [approved design](../design/v3/index.html) is the visual reference. Product decisions, evidence and dependency details live in [planning](../docs/planning/) and [research](../docs/research/).

The table covers the initial release. For the current account, roster, team profile, HTTP and submission rules, see the [judging simplification revision](judging-simplification/README.md).

| # | Spec | Wave | What it covers |
| --- | --- | --- | --- |
| 00 | [Stack, product and design decision](00-stack-and-design.md) | 0 | Record the choices that every implementation unit inherits. |
| 01 | [Workspace and validation harness](01-workspace.md) | 1 | Make the React workspace runnable and register routes without a shared feature map. |
| 02 | [Stage Desk visual foundations](02-visual-foundations.md) | 2 | Create the common visual materials and app frame for the approved Stage Desk. |
| 03 | [Shared workspace contracts](03-workspace-contracts.md) | 2 | Define the vocabulary and DTO for the protected judge dashboard. |
| 04 | [Rank and privacy policy](04-ranking-policy.md) | 3 | Provide a pure ranking and score visibility policy for server read models. |
| 05 | [Judge Dashboard rehearsal surface](05-judge-dashboard.md) | 3 | Deliver the first application page using the approved Stage Desk and realistic demonstration data. |
| 06 | [HTTP host and feature registration](06-api-host.md) | 2 | Create the Express host, configuration and feature registration seam. |
| 07 | [PostgreSQL data model and migrations](07-postgres-schema.md) | 3 | Encode event, assignment, ballot, scoring and audit identity in PostgreSQL. |
| 08 | [Session and role boundary](08-session-api.md) | 4 | Authenticate judges and organizers with revocable sessions and competition access. |
| 09 | [Organizer presentation and lifecycle rules](09-session-control.md) | 5 | Control presenter changes, start, transactional close and reopen. |
| 10 | [Competition configuration and roster API](10-event-configuration.md) | 5 | Let organizers replace demo branding, judges, teams and evaluation criteria. |
| 11 | [Ballot revisions, submit and unlock](11-ballot-transactions.md) | 6 | Persist draft scores, protect submissions and support audited unlock. |
| 12 | [Judge dashboard and team reads](12-judge-read-model.md) | 5 | Return scoped presenter, progress, queue and ballot statuses for each judge. |
| 13 | [Standings and event progress API](13-standings-api.md) | 5 | Return private live standings with progress and visible-score projections. |
| 14 | [Seed and reset demonstration data](14-demo-fixture.md) | 4 | Create the deterministic, replaceable demonstration dataset. |
| 15 | [Sign-in and session UI](15-sign-in.md) | 5 | Give judges and organizers access through the protected app entry. |
| 16 | [Authenticated live invalidation](16-live-invalidation.md) | 5 | Notify connected clients when committed data changes and resynchronize on reconnect. |
| 17 | [Live Judge Dashboard wiring](17-dashboard-live.md) | 6 | Connect the approved Judge Dashboard to protected reads and live updates. |
| 18 | [Participating teams and My evaluations](18-teams-ui.md) | 6 | Make a judge’s assigned roster and personal ballot work easy to find. |
| 19 | [Scoring and confirmation experience](19-evaluation-ui.md) | 7 | Deliver fast accessible scoring with autosave and one submit action. |
| 20 | [Live leaderboard and filters](20-leaderboard-ui.md) | 6 | Build the approved standings page with clear tie groups and compact mobile score details. |
| 21 | [Organizer presentation control](21-presentation-ui.md) | 7 | Give organizers presenter control and a clear view of judging completion. |
| 22 | [Organizer configuration screens](22-setup-ui.md) | 6 | Expose setup controls in dedicated organizer pages using shared form patterns. |
| 23 | [Local operation and demo walkthrough](23-local-operations.md) | 8 | Document a reproducible no-container setup and safe demo operation. |
| 24 | [End-to-end suite](24-e2e-suite.md) | 9 | Exercise the integrated judge and organizer paths in independent browser sessions. |
| 25 | [Verification pass](25-verification-pass.md) | 10 | Prove the release candidate from clean inputs and fold the implementation inventory. |

## Execution waves

- W0: 00
- W1: 01
- W2: 02, 03, 06
- W3: 04, 05, 07
- W4: 08, 14
- W5: 09, 10, 12, 13, 15, 16
- W6: 11, 17, 18, 20, 22
- W7: 19, 21
- W8: 23
- W9: 24
- W10: 25

Read dependencies from each unit header. The initial release began with the judge dashboard and moved to the authenticated backend.

## Run PitchRank

Follow the [project README](../README.md) to install the workspace, migrate PostgreSQL and provision the organizer. The [initial tracker](PROGRESS.md) and [spec 25](25-verification-pass.md) record the initial release evidence.

## Open questions

- The hosting provider and actual event data will be supplied separately. Local and managed PostgreSQL are supported.

## Known gaps

- The validator may warn about locally completed specs lacking GitHub issues. This workspace has no Git repository or configured remote. Local evidence is in each spec Log.
- Browser screenshots and test traces are local artifacts in `output/playwright/`. The integrated application suite is spec 24.
