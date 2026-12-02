# PitchRank reuse inventory

Use these paths when extending PitchRank. The numbered specs describe each boundary and record its verification.

## Approved design reference

- `design/v3/index.html` and `design/v3/preview.js` show the Stage Desk layout, route flows and deterministic 24-team sample.
- `design/v3/tokens.css` contains reviewed semantic colors and shared dimensions.
- `design/v3/stage-desk.css` and `design/v3/leaderboard.css` are visual references for layout, charts and mobile disclosures.
- `design/v3/assets/Geist-Variable.woff2` and `design/v3/assets/Geist-LICENSE.txt` contain the locally bundled font and its license.
- [Current judging rules](judging-simplification/ARCHITECTURE.md) define roles, privacy, scoring and the event lifecycle.

## Workspace and verification

### workspace-commands

`package.json` — Root commands for workspace development, builds, tests and migration dispatch. Added by spec 01.

### route-discovery

`apps/web/src/app/router.tsx` — Loads named descriptors from feature route modules and provides a shared fallback. Added by spec 01.

### unit-test-discovery

`vitest.config.ts` — Discovers colocated tests across both applications, shared contracts, and local scripts. Added by spec 01.

### local-operation

`README.md` — Organizer provisioning, setup, operation and deployment instructions. Updated by spec 34.

### local-environment-check

`scripts/local-check.mjs` — Validates local settings and reports omissions without exposing secret values. Added by spec 23.

### browser-suite

`playwright.config.ts` — Runs isolated judge and organizer workflows against a disposable PostgreSQL database. Added by spec 24.

## Shared interface

### stage-desk-tokens

`apps/web/src/shared/styles/tokens.css` — Stage Desk colors, dimensions and type tokens consumed by the common Tailwind styles. Added by spec 02.

### shared-primitives

`apps/web/src/shared/ui/` — Button, Badge and Panel provide common actions, states and surfaces. Added by spec 02.

### judge-shell

`apps/web/src/shared/ui/shell.tsx` — Shell provides the responsive judge rail, event header, identity and skip navigation. Added by spec 02.

### judge-dashboard

`apps/web/src/features/dashboard/dashboard.tsx` — JudgeDashboard renders the validated dashboard DTO for signed-in judges. Added by spec 05.

### sign-in

`apps/web/src/features/session/sign-in.tsx` — SignIn accepts the organizer email or generated judge ID and a password. Updated by spec 29.

### judge-frame

`apps/web/src/features/session/judge-frame.tsx` — JudgeFrame and ReadingState handle role gating, resource loading and retry. Added by spec 15.

### live-dashboard

`apps/web/src/features/dashboard-live/route.tsx` — Binds JudgeDashboard to the authenticated HTTP query. Updated by spec 28.

### team-directory

`apps/web/src/features/teams/teams.tsx` — TeamDirectory presents the team roster or the current judge’s own evaluation queue. Added by spec 18.

### evaluation-form

`apps/web/src/features/evaluation/evaluation.tsx` — EvaluationForm holds local scores and confirms the single final submission. Updated by spec 31.

### leaderboard

`apps/web/src/features/leaderboard/leaderboard.tsx` — Leaderboard renders approved score projections, ties and mobile breakdowns. Added by spec 20.

### presentation-control

`apps/web/src/features/presentation/presentation.tsx` — PresentationPage handles stage movement and the judging lifecycle. Updated by spec 31.

### organizer-setup

`apps/web/src/features/organizer-setup/setup.tsx` — SetupPage covers event details, roster membership, judge accounts, official criteria and CSV preview. Updated by spec 30.

### team-profile

`apps/web/src/features/team-profile/team-profile.tsx` — TeamProfileSummary presents the team and project details. The organizer uses the contact details projection and the judge uses the public member-name projection. Added by spec 32.

## Shared policies and contracts

### shared-schemas

`packages/contracts/package.json` — Workspace exports for Zod schemas and shared request, response and domain types. Added by spec 03.

### dashboard-contract

`packages/contracts/src/dashboard.ts` — DashboardData and dashboardSchema define route payload and common role and status vocabularies. Added by spec 03.

### rank-standings

`packages/contracts/src/ranking.ts` — rankStandings computes dense ranking, totals, percentages and viewer-visible score states. Added by spec 04.

### official-rubric

`packages/contracts/src/rubric.ts` — The supplied ten-criterion RIXON 26 rubric serves provisioning and start validation. Added by spec 10.

### http-refresh

`apps/web/src/shared/http/refresh.ts` — Shared TanStack Query refresh options for the visible event views. Added by spec 28.

### authenticated-request

`apps/web/src/shared/http/client.ts` — Same-origin JSON requests validate responses and pass the session CSRF token for writes. Added by spec 15.

## Backend and persistence

### http-host

`apps/api/src/app/host.ts` — createApp, HttpError and FeatureRegistration compose the common HTTP boundary. Added by spec 06.

### postgres-schema

`apps/api/prisma/schema.prisma` — Domain models and migrations enforce scoped identity, unique ballots and bounded points. Added by spec 07.

### storage-client

`apps/api/src/storage/client.ts` — Prisma adapter lifecycle, serializable transactions and database health. Added by spec 07.

### session-boundary

`apps/api/src/features/session/boundary.ts` — Shared cookie, origin, authentication, role and assignment controls for HTTP. Added by spec 08.

### competition-lifecycle

`apps/api/src/features/lifecycle/service.ts` — Event lookup, presentation state, lifecycle rules and transaction retry. Added by spec 09.

### competition-setup

`apps/api/src/features/configuration/service.ts` — Validates and projects setup fields and previews CSV data. Added by spec 10.

### ballot-write

`apps/api/src/features/ballot/service.ts` — Validates complete scoring and rejects any resubmission. Updated by spec 31.

### judge-reads

`apps/api/src/features/judge-read/service.ts` — buildDashboard and buildTeamList project personal and aggregate progress. Added by spec 12.

### standings-route

`apps/api/src/features/standings/routes.ts` — Private judge endpoint combines event data with the shared ranking policy. Added by spec 13.

### team-profile-read

`apps/api/src/features/judge-read/team-profile.ts` — Loads the judge-visible team profile with member names. Added by spec 32.
