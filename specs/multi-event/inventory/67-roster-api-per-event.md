# Spec 67 inventory — Event roster API

| Item | Path | Use |
| --- | --- | --- |
| Organizer roster endpoints | `apps/api/src/features/configuration/routes.ts` | The setup view and its branding, team, CSV and judge endpoints are scoped to `/api/organizer/setup/:eventId`. Completed events remain readable and reject mutations with `EVENT_COMPLETED`. CSV and judge add/remove remain Setup-only. |
| Live team changes | `apps/api/src/features/configuration/routes.ts` | Setup and Judging support team add, edit, activation, deactivation and deletion. Deactivation or deletion of the presenter clears the stage in the same serializable transaction. `TEAM_HAS_SCORES` protects a team's submitted ballots from deletion, including CSV roster replacement. |
| Setup view and contract | `apps/api/src/features/configuration/service.ts`, `packages/contracts/src/configuration.ts` | `readSetup(db, event)` includes `teams[].submittedBallots` on every team. The schema accepts legacy DTOs without that field during the screen migration. |
| Roster API tests | `apps/api/src/features/configuration/configuration.test.ts` | Covers CSV and input rules, plus HTTP routes backed by rollback-isolated rows in the disposable PostgreSQL test database. |
