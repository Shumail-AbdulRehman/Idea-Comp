# PitchRank judging revision inventory

The [original inventory](../INVENTORY.md) records the initial release. The entries here cover the revised runtime workflows.

## HTTP API transport
- Reuse `apps/api/src/app/host.ts` for the same-origin Express host and feature registration.
- Reuse `apps/api/src/app/start.ts` for startup and graceful shutdown. The local proxy lives in `vite.config.ts`.

## HTTP query refresh
- Reuse the refresh options in `apps/web/src/shared/http/refresh.ts` across visible event queries.
- Reuse existing cache keys and mutations with the authenticated request helper in `apps/web/src/shared/http/client.ts`.

## Credential-only sign-in
- Reuse the credential and role session boundary in `apps/api/src/features/session/` and the form in `apps/web/src/features/session/sign-in.tsx`.
- The existing organizer bootstrap command and environment names remain the production provisioning route.

## Organizer roster changes
- Reuse `apps/api/src/features/configuration/routes.ts` for audited roster and judge-access writes.
- Reuse `apps/web/src/features/organizer-setup/setup.tsx` for the organizer roster, judge ID display and access controls.

## Final submitted evaluations
- Reuse `apps/api/src/features/ballot/service.ts` and `packages/contracts/src/ballot.ts` for complete scoring and submitted-state guards.
- Reuse the evaluation form and confirmation in `apps/web/src/features/evaluation/evaluation.tsx`.

## Structured team members
- Reuse the structured members model in `apps/api/prisma/schema.prisma` and the judge-visible projection in `apps/api/src/features/judge-read/team-profile.ts`.
- Reuse the profile view in `apps/web/src/features/team-profile/team-profile.tsx` and the member editor in `apps/web/src/features/organizer-setup/team-members.tsx`.
