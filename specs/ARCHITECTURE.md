# PitchRank architecture

This is the current production layout. Spec 01 established the workspace and [specs 26–34](judging-simplification/README.md) describe the judging revision.

| Path | Responsibility |
| --- | --- |
| `apps/web/src/app/` | Router and shared providers. Vite discovers feature route descriptors at `features/*/route.tsx`. |
| `apps/web/src/features/` | Judge dashboard, session, teams, evaluation, standings and organizer screens with their own resource hooks. |
| `apps/web/src/shared/` | Tokens, licensed fonts, UI primitives, HTTP client and refresh options. |
| `apps/api/src/app/` | Express factory, config, Prisma lifecycle and production web serving. |
| `apps/api/src/features/` | Feature route descriptors, schemas at HTTP edge, services and Prisma adapters colocated by domain. |
| `apps/api/prisma/` | Schema and checked-in SQL migrations. |
| `packages/contracts/src/` | Zod runtime DTOs, shared vocabularies and compiled or server-transpiled TypeScript exports. |
| `e2e/` | Isolated Playwright flows and test seed orchestration. |

The Node server is a single, same-origin service. It discovers per-feature route descriptors at startup. It connects to local or managed PostgreSQL.

## Persistent boundaries

| Aggregate | Stored information |
| --- | --- |
| Account and Session | Unique generated ID for judge sign-in, normalized email for organizer sign-in, bcrypt hash, enabled flag and role. Cookie holds a signed JWT with an opaque session ID. Session row supports expiration and revocation, and binds an origin/CSRF token. |
| Competition and Assignment | Branding, event state, active presenter and three judge seats. Assignment eligibility during judging is separate from sign-in access. |
| Team | Project title, pitch order, description, lead, organization and structured member records. A member record includes a name, SAP ID and email. Legacy member names migrate with empty contact fields. |
| Ballot and Scores | Unique competition + judge + team, submission timestamp, private remarks and one score per criterion. Scores use exact integer criterion references across the same event and a 1–5 SQL check. Legacy unsubmitted storage is outside all product reads. |
| Audit | Append-only records for lifecycle changes, roster and access changes, and protected setup writes. |

## API surface

| Route group | Purpose |
| --- | --- |
| `/api/session` | Organizer email or generated judge ID with a password, current account and sign-out |
| `/api/judge/dashboard` and `/api/judge/teams` | Scoped personal progress, active presenter, queue, and team-specific ballot status |
| `/api/judge/teams/:teamId` | Judge-visible team profile with member names |
| `/api/ballots/:teamId` | Read evaluation and submit a complete ballot through the submission action |
| `/api/standings` | Filtered per-judge projection and normalized event progress |
| `/api/organizer/*` | Competition setup, roster CSV, judge access, organizer team details, progress, presenter and lifecycle |
| `/api/health` | HTTP availability and production database health state |

HTTP errors carry stable codes for invalid input, unauthenticated, forbidden, duplicate values and lifecycle conflicts. TanStack Query refreshes visible event views about every four seconds. Focus and reconnect also refresh stale views. Mutations update or invalidate their relevant cache entries.

## Invariants

1. Competition ownership and assignment constrain every team, criterion and ballot access.
2. An account has one role. The server generates unique judge IDs and checks them on sign-in. Judge reads and writes require both enabled sign-in access and an event assignment. Disabling an account revokes its sessions. The frozen panel and submitted results continue to include the judge.
3. Three enabled judges, the official rubric and at least one active team are required at start.
4. The only rubric is the supplied RIXON 26 software scorecard with ten criteria. Each judge can award 50 marks and the three-judge panel 150. The roster, order and assignments freeze at start. Reopen keeps those records and ballots.
5. The open evaluation form holds unsubmitted scores locally. A complete submission includes every active criterion.
6. Submitted ballots remain immutable through subsequent reads, duplicate submit attempts and event lifecycle transitions.
7. Close is transactional and requires every team × judge submission. Concurrent submit and close cannot bypass this rule.
8. Only eligible teams rank. Dense ranks use exact integer totals. Display rounding never changes a tie.
9. Server standings hide peer scores until the viewer submits for that team. Organizer completion responses omit scores and remarks. SAP IDs and member emails are visible only to organizers.
10. Organizer bootstrap creates an event and the official rubric with empty rosters. Playwright fixture setup runs against a disposable database.
11. Feature route descriptors allow parallel implementation without changing a shared route table. Unit access occurs through injected clock, session, storage or HTTP boundaries.
12. Only the final e2e suite drives multiple browser contexts against a seeded application. All earlier browser screenshots are visual inspections.
