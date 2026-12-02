# Architecture

These rules extend the [workspace architecture](../ARCHITECTURE.md).

| Boundary | Entry point | Responsibility |
| --- | --- | --- |
| HTTP transport | `apps/api/src/app/host.ts`, `apps/api/src/app/start.ts`, `vite.config.ts` | Start the same-origin API, discover feature routes and proxy local HTTP requests. |
| Browser query policy | `apps/web/src/shared/http/refresh.ts` | Refresh visible event views every four seconds using TanStack Query. Focus and reconnect can refresh stale data. |
| Credentials | `apps/api/src/features/session/boundary.ts`, `apps/api/src/features/configuration/bootstrap.ts` | Resolve organizer email or judge ID, provide cookie sessions and provision the organizer account. |
| Setup | `apps/api/src/features/configuration/routes.ts` | Generate unique judge IDs, assign three open judge seats and enforce setup-only membership changes. |
| Profiles | `apps/api/src/features/judge-read/team-profile.ts`, `packages/contracts/src/teams.ts` | Project the judge-visible team details and member names. Preserve contact values only in the organizer setup projection. |
| Submission | `apps/api/src/features/ballot/routes.ts`, `packages/contracts/src/ballot.ts` | Validate and commit a complete evaluation once. |
| Verification | `e2e/`, `playwright.config.ts` | Provision fixtures through the browser suite's isolated PostgreSQL database. |

## Invariants

1. Normalize the sign-in identifier before role-specific lookup. Use a unique random judge ID with a `PR-` prefix and twelve hexadecimal digits. Keep organizer emails normalized. New judges have a name and password, and existing real judges retain their password hashes after receiving an ID.
2. Starting judging freezes the three-seat panel, team membership in the roster and pitch order. Account access changes do not alter panel membership. Disabling revokes existing sessions and prevents new sessions. A disabled judge's submitted results and denominator stay in the standings. Outstanding submissions still need that judge, so the organizer can restore access.
3. The scoring form keeps unfinished choices in browser memory. Persist only a complete confirmed evaluation. Historical unsubmitted rows have no displayed scores, progress or rank eligibility. Existing submitted ballots stay immutable.
4. Structured members have a name, text SAP ID and email. Migrated name-only rows retain names and may have empty contact fields. An assigned judge can see a team's profile and member names. The organizer can also see member SAP IDs and emails.
5. Each feature enforces read and write access at the server. Client refreshes use the same resource projections as manual navigation. A refresh failure must not clear in-progress scoring input.
6. New event bootstrap creates the official rubric and an organizer with empty rosters. Runtime command and route discovery exclude demo functionality. Test fixtures live in a disposable database and old sample data can stay in its existing database.
