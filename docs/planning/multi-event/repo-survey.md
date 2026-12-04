# Multi-event — repo survey (2026-12-04)

## git
```
d5862f9 Fix results ties and phone layout, final leaderboard wording, add page loaders
074fac7 Organizer: Sign out in the top-bar account menu, like judges
dc14b74 Add Netlify config: build the web app and proxy /api to the backend
e0d7f03 ui-redesign W6: spec 58 verification pass and run report
47251fb ui-redesign W4-W5: spec 51 leaderboard, spec 57 browser suite
4fd19f8 ui-redesign W3: specs 47-50, 52-56 (spec 51 in progress)
8a882ab ui-redesign W2: spec 44
ce82711 ui-redesign W1: specs 43, 45, 46
9f4cb0a Codex run brief: gpt-6.2-sol, medium/high effort only
677ece2 Add Codex run brief for ui-redesign
191caed Baseline: PitchRank app, approved r2 design and UI redesign specs 42-58
 M .impeccable/hook.cache.json
?? docs/planning/multi-event/
```

## Findings (read from the tree)

- One event per server: every API feature calls `currentCompetition(db, config.COMPETITION_SLUG)` (`apps/api/src/features/lifecycle/service.ts`). Callers: standings, results, ballot, judge-read, lifecycle, configuration routes, `configuration/bootstrap.ts`, `configuration/workbook-import*.ts`. `COMPETITION_SLUG` defaults to `launchpad` in `apps/api/src/app/config.ts`.
- Data model (`apps/api/prisma/schema.prisma`): `Competition` (slug, name, status SETUP/JUDGING/COMPLETED, isDemo, currentTeamId), `Team` (active flag, unique pitchOrder per event), `Criterion` (name, description, displayOrder, active — no max), `JudgeAssignment` (seat unique per event), `Ballot`/`Score`, `AuditEvent`. Judges are `User` rows with a `loginId`, linked to an event only through `JudgeAssignment`. 4 migrations.
- Scale fixed at 1–5: `packages/contracts/src/ballot.ts` (points max 5), `apps/api/src/features/ballot/service.ts` (`validateBallotWrite`), `judge-read/service.ts` (`criterionCount * 5`), `standings/routes.ts`, `packages/contracts/src/ranking.ts` (`maximumPerJudge = criterionCount * 5`), `apps/web/src/features/evaluation/evaluation.tsx` (five labelled ratings).
- Panel fixed at 3: `lifecycle/service.ts` (`judges.length !== 3`), configuration judge seats `[1, 2, 3]`, `contracts/dashboard.ts` (`seat`/`panelSize` max 3).
- Start judging requires the exact RIXON 26 rubric: `lifecycle/routes.ts` compares criteria with `rixon26Rubric`.
- Roster lock: `configuration/service.ts#assertSetup` blocks team add/delete, pitch order, active, entry ID, CSV and judge add/remove outside SETUP.
- API features are auto-discovered from `apps/api/src/features/*/routes.ts`; each exports `feature = { path, register }` and is mounted at `/api<path>` with a plain `express.Router()` (no `mergeParams`).
- Web routes are auto-discovered from `apps/web/src/features/*/route.tsx` (`app/router.tsx`). Organizer pages: `/organizer` (presentation), `/organizer/teams` and `/organizer/judges` (organizer-setup), `/organizer/results` (results). Tabs live in `apps/web/src/shared/ui/shell.tsx#destinations`.
- Tests: Vitest unit (`npm test`), Playwright e2e in `e2e/` (`judging.spec.ts`, `organizer.spec.ts`, `redesign.spec.ts`, shared `fixtures.ts`, `data.ts`).
- Live: RIXON 26 is deployed and COMPLETED with real final results. Any migration must keep it intact.
