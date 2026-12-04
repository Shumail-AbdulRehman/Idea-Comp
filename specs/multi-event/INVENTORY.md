# Inventory — many events

What exists before this set, for reuse. The full lists are the [base inventory](../INVENTORY.md) and the [UI redesign inventory](../ui-redesign/INVENTORY.md). Specs record what they add in [`inventory/`](inventory/); the verification pass (spec 80) folds those records in here.

## API

| Item | Path | Use |
| --- | --- | --- |
| Feature discovery and errors | `apps/api/src/app/features.ts`, `apps/api/src/app/host.ts` | A folder with `routes.ts` exporting `feature = { path, register }` is mounted at `/api<path>`. `HttpError(status, code, message)` becomes `{ error: { code, message } }`. |
| Event lookup (legacy) | `apps/api/src/features/lifecycle/service.ts#currentCompetition` | Finds the event by slug. Replaced by `lifecycle/event-scope.ts` (spec 63), removed in spec 69. |
| Serializable retry | `apps/api/src/features/lifecycle/service.ts#retrySerializable` | Wrap every write in it; maps P2034 to 409 `CONCURRENT_UPDATE`. |
| Presentation read and rules | `apps/api/src/features/lifecycle/service.ts` (`loadPresentation`, `selectPresenter`, `nextCompetitionState`) | Active teams, panel, ballot counts; start, close and reopen rules. |
| Role and judge guards | `apps/api/src/features/session/boundary.ts` (`requireRole`, `requireJudgeAssignment`, `principalOf`) | Use on every route. |
| Setup read and roster lock | `apps/api/src/features/configuration/service.ts` (`readSetup`, `assertSetup`, `reviewCsv`) | Setup view for the organizer; CSV review. |
| Team profile read | `apps/api/src/features/judge-read/team-profile.ts` | Active team profile for judges and ballots. |
| Ballot rules | `apps/api/src/features/ballot/service.ts` (`validateBallotWrite`, `assertJudgingOpen`) | Score validation and final submission. |
| Ranking | `packages/contracts/src/ranking.ts` (`rankStandings`, `rankResults`) | Dense ranking for teams with every ballot in. |
| Audit trail | `AuditEvent` rows | Every organizer write records `operation` and `reference`. |
| Official rubric | `packages/contracts/src/rubric.ts#rixon26Rubric` | The ten RIXON 26 criteria; bootstrap seed for the first event. |

## Web

| Item | Path | Use |
| --- | --- | --- |
| Shell and frames | `apps/web/src/shared/ui/shell.tsx`, `apps/web/src/features/presentation/organizer-frame.tsx`, `apps/web/src/features/session/judge-frame.tsx` | Tabs, status chip, account menu; session guards; `ReadingState` for load errors. |
| Primitives | `apps/web/src/shared/ui/button.tsx`, `badge.tsx`, `panel.tsx`, `segmented.tsx`, `toast.tsx`, `loading.tsx` | Buttons (add `danger` in spec 70), chips, panels, filters, toasts, page loaders. |
| HTTP | `apps/web/src/shared/http/client.ts`, `refresh.ts` | `request`, `jsonRequest`, `ApiError`, four-second `eventRefresh`. |
| Organizer screens | `apps/web/src/features/presentation/`, `organizer-setup/`, `results/` | Control room, Teams and Judges, Results. |
| Scorecard | `apps/web/src/features/evaluation/evaluation.tsx` | Five labelled ratings today; per-criterion scale in spec 77. |
| Dialog pattern | native `<dialog>` in `organizer-setup/setup.tsx` and `presentation/presentation.tsx` | Reuse it; do not add a dialog library. |

## Tests

| Item | Path | Use |
| --- | --- | --- |
| Unit runner | `vitest.config.ts`, `npm test` | jsdom + Testing Library for web, node for API. Optional PostgreSQL tests read `PITCHRANK_TEST_DATABASE_URL`. |
| Browser suite | `playwright.config.ts`, `e2e/fixtures.ts`, `e2e/data.ts` | Disposable `_e2e` database, sign-in helpers, three viewports. |
