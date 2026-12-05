# Inventory — many events

Reusable components, contracts and tests for many events. See the [base inventory](../INVENTORY.md) and [UI redesign inventory](../ui-redesign/INVENTORY.md) for earlier parts of the system.

## API

| Item | Path | Use |
| --- | --- | --- |
| Feature discovery and errors | `apps/api/src/app/features.ts`, `apps/api/src/app/host.ts` | A folder with `routes.ts` exporting `feature = { path, register }` is mounted at `/api<path>`. `HttpError(status, code, message)` becomes `{ error: { code, message } }`. |
| Event lookup | `apps/api/src/features/lifecycle/event-scope.ts` | Resolves the current event or an event by UUID and guards completed-event writes. |
| Serializable retry | `apps/api/src/features/lifecycle/service.ts#retrySerializable` | Wrap every write in it; maps P2034 to 409 `CONCURRENT_UPDATE`. |
| Presentation read and rules | `apps/api/src/features/lifecycle/service.ts` (`loadPresentation`, `selectPresenter`, `nextCompetitionState`) | Active teams, panel, ballot counts; start, close and reopen rules. |
| Role and judge guards | `apps/api/src/features/session/boundary.ts` (`requireRole`, `requireJudgeAssignment`, `principalOf`) | Use on every route. |
| Setup read and Setup-only write guard | `apps/api/src/features/configuration/service.ts` (`readSetup`, `assertSetup`, `reviewCsv`) | Setup view for the organizer; CSV review. |
| Team profile read | `apps/api/src/features/judge-read/team-profile.ts` | Active team profile for judges and ballots. |
| Ballot rules | `apps/api/src/features/ballot/service.ts` (`validateBallotWrite`, `assertJudgingOpen`) | Score validation and final submission. |
| Ranking | `packages/contracts/src/ranking.ts` (`rankStandings`, `rankResults`) | Dense ranking for teams with every ballot in. |
| Audit trail | `AuditEvent` rows | Every organizer write records `operation` and `reference`. |
| Official rubric | `packages/contracts/src/rubric.ts#rixon26Rubric` | The ten RIXON 26 criteria; bootstrap seed for the first event. |

## Web

| Item | Path | Use |
| --- | --- | --- |
| Shell and frames | `apps/web/src/shared/ui/shell.tsx`, `apps/web/src/features/presentation/organizer-frame.tsx`, `apps/web/src/features/session/judge-frame.tsx` | Tabs, status chip, account menu; session guards; `ReadingState` for load errors. |
| Primitives | `apps/web/src/shared/ui/button.tsx`, `badge.tsx`, `panel.tsx`, `segmented.tsx`, `toast.tsx`, `loading.tsx` | Buttons including `danger`, chips, panels, filters, toasts, page loaders. |
| HTTP | `apps/web/src/shared/http/client.ts`, `refresh.ts` | `request`, `jsonRequest`, `ApiError`, four-second `eventRefresh`. |
| Organizer screens | `apps/web/src/features/presentation/`, `organizer-setup/`, `results/` | Control room, Teams and Judges, Results. |
| Scorecard | `apps/web/src/features/evaluation/evaluation.tsx` | Per-criterion rating scale with five labels for criteria scored 1–5. |
| Dialog pattern | Native `<dialog>` and `.pr-dialog` in `apps/web/src/shared/styles/globals.css` | Events, Criteria and Teams use the shared dialog styles with local layout. |

## Tests

| Item | Path | Use |
| --- | --- | --- |
| Unit runner | `vitest.config.ts`, `npm test` | jsdom + Testing Library for web, node for API. Optional PostgreSQL tests read `PITCHRANK_TEST_DATABASE_URL`. |
| Browser suite | `playwright.config.ts`, `e2e/fixtures.ts`, `e2e/data.ts` | Disposable `_e2e` database, sign-in helpers, three viewports. |

## Implementation records

### 60. [Current event and highest score in the data model](inventory/60-event-data-model.md)

| Item | Path | Use |
| --- | --- | --- |
| Event fields | `apps/api/prisma/schema.prisma` | `Competition.isCurrent` defaults to false. `Competition.edition` stores the optional edition or track. |
| Criterion maximum | `apps/api/prisma/schema.prisma` | `Criterion.maxPoints` defaults to 5. PostgreSQL accepts whole numbers from 2 to 10. |
| Multi-event migration | `apps/api/prisma/migrations/20261204000000_multi_event/migration.sql` | Marks the newest non-demo event current and enforces one current event at most. Existing criteria receive a maximum of 5. Score writes enforce the range from 1 to the referenced criterion's maximum. |
| Generated types | `apps/api/src/generated/prisma/` | Prisma client reads and writes the new fields. |
| PostgreSQL checks | `apps/api/src/storage/multi-event-schema.test.ts` | Verifies the backfill and score constraints against the disposable database set by `PITCHRANK_TEST_DATABASE_URL`. |

### 61. [Event and criteria contracts](inventory/61-event-criteria-contracts.md)

| Export | Import path | Use |
| --- | --- | --- |
| `eventSummarySchema`, `EventSummary` | `@pitchrank/contracts/events` | Event identity, edition, status, `isCurrent`, timestamps, counts and completed-event winner. The optional `highestCriterionPoints` gives the largest active criterion maximum, or `null` when there are no active criteria. |
| `eventsListSchema`, `EventsList` | `@pitchrank/contracts/events` | Array of summaries, current event first and remaining events ordered by descending `createdAt`. Null creation dates sort last. |
| `createEventInput`, `CreateEventInput` | `@pitchrank/contracts/events` | Trimmed name and optional edition. Send `criteriaSource` with `type: 'none'` or `type: 'copy'` and `eventId`. |
| `criterionSchema`, `Criterion`, `criterionMaxPointsSchema`, `MIN_CRITERION_MAX_POINTS`, `MAX_CRITERION_MAX_POINTS` | `@pitchrank/contracts/criteria` | Criterion record and integer bounds for `maxPoints`. |
| `addCriterionInput`, `editCriterionInput`, `reorderCriteriaInput` and their inferred types | `@pitchrank/contracts/criteria` | Strict criterion write bodies. Send `description: null` to clear wording and `criterionIds` for an ordered list of IDs. |
| `criteriaViewSchema`, `CriteriaView`, `criteriaEditMode`, `CriteriaEditMode` | `@pitchrank/contracts/criteria` | Event status, ordered criteria, `maximumPerJudge` and the `editable` mode. |

### 62. [Per-criterion scoring in the contracts](inventory/62-scoring-maxima-contracts.md)

| Item | Path | Use |
| --- | --- | --- |
| Ballot score and criterion maximum | `packages/contracts/src/ballot.ts` | `ballotWrite` and `ballotSchema` accept integer points from 1 to 10. The ballot response parser defaults a missing criterion `maxPoints` to 5. The API checks each submission against its criterion's maximum. |
| Ranking with a rubric maximum | `packages/contracts/src/ranking.ts` | `rankStandings` and `rankResults` take the sum of the active criteria's highest scores as an optional final argument. The panel size scales it to a team maximum for percentages. Existing calls keep the 5-point scale. |
| Unsent scores | `apps/web/src/features/evaluation/unsent-scores.ts` | `saveUnsentScores` accepts integer picks from 1 to 10. `readUnsentScores` takes an optional `ReadonlyMap<string, number>` of criterion maximums and filters out picks above those limits. Legacy reads still validate the entire draft against the 5-point scale. |

### 63. [Current event resolution and the judge guard](inventory/63-current-event-resolution.md)

| Item | Path | Use |
| --- | --- | --- |
| Event lookup | `apps/api/src/features/lifecycle/event-scope.ts` | `findCurrentEvent(db)` allows a missing current event. `requireCurrentEvent(db)` and `requireEventById(db, eventId)` require an event and return 404 when it is unavailable. |
| Completed event guard | `apps/api/src/features/lifecycle/event-scope.ts` | `assertEventNotCompleted(event)` rejects writes to a completed event with 409 `EVENT_COMPLETED`. |
| Presentation routes | `apps/api/src/features/lifecycle/routes.ts` | Resolve the current event inside the transaction. Starting judging requires three active judges, an active team and an active criterion. |
| Judge assignment guard | `apps/api/src/features/session/boundary.ts` | Requires an active judge's assignment to the given event. An assignment to another event produces 403 `EVENT_NOT_CURRENT` with a message naming the event. |
| Resolution and route tests | `apps/api/src/features/lifecycle/event-scope.test.ts` | Exercises lookup errors, current-event presentation routes, the start rule and judge assignment outcomes with mocked storage. |

### 64. [Judge reads, ballots and standings on the current event](inventory/64-judge-side-scoring.md)

| Item | Path | Use |
| --- | --- | --- |
| Ballot reads and submissions | `apps/api/src/features/ballot/routes.ts` | Resolve the current event, require a judge assignment, and include each active criterion's `maxPoints` in both responses. |
| Ballot validation | `apps/api/src/features/ballot/service.ts` | Require one integer score per active criterion within its range. Use `INVALID_SCORE` for out-of-range or fractional points. |
| Judge dashboard, team list and team detail | `apps/api/src/features/judge-read/routes.ts`, `service.ts` | Read from the current event and show the active rubric's total possible points on the dashboard. |
| Standings | `apps/api/src/features/standings/routes.ts` | Rank active teams using the current event's rubric maximum and panel size. |
| Route tests | `apps/api/src/features/ballot/ballot.test.ts`, `apps/api/src/features/judge-read/judge-read.test.ts` | Exercise mixed scoring ranges, inactive teams, ranking percentages and all six judge endpoints' current-event guard. |

### 65. [Events API](inventory/65-events-api.md)

| Item | Path | Use |
| --- | --- | --- |
| Organizer events routes | `apps/api/src/features/events/routes.ts` | Private list, detail, create and make-current endpoints under `/api/organizer/events`. Mutations validate the outgoing summary in their serializable transaction. |
| Event summaries | `apps/api/src/features/events/service.ts` | `listEvents(db)` and `readEvent(db, eventId)` return organizer summaries. Active criteria and event-specific ranking determine each completed event's winner. |
| Event creation | `apps/api/src/features/events/service.ts#createEvent` | `createEvent(db, actorId, input, initialCriteria?)` takes the caller's serializable transaction and returns the new Setup competition. Bootstrap can provide explicit criteria with a `none` source. |
| Current event switch | `apps/api/src/features/events/service.ts#makeEventCurrent` | Validates the target and the current event's status before changing both flags and auditing in the caller's serializable transaction. |
| Route tests | `apps/api/src/features/events/events.test.ts` | Exercises access, summaries, a tied winner, rubric copy, bootstrap, slug races and event switching. |

### 66. [Criteria API](inventory/66-criteria-api.md)

| Item | Path | Use |
| --- | --- | --- |
| Organizer criteria router | `apps/api/src/features/criteria/routes.ts` | Registers `/api/organizer/criteria/:eventId` and returns the selected event’s `CriteriaView` for reads and successful writes. |
| Criteria writes | `POST /:eventId`, `PATCH /:eventId/:criterionId`, `PUT /:eventId/order`, `DELETE /:eventId/:criterionId` | Uses the spec 61 input contracts and records audit entries in the write transaction. Setup allows structural edits, judging allows wording edits, and completed events are read-only. |
| Criteria route tests | `apps/api/src/features/criteria/criteria.test.ts` | Exercises the mounted feature with a mock transaction client, including collision-free reordering with inactive rows, event isolation, totals, edit modes, authorization and audit operations. |

### 67. [Teams and judges API per event, with live team changes](inventory/67-roster-api-per-event.md)

| Item | Path | Use |
| --- | --- | --- |
| Organizer roster endpoints | `apps/api/src/features/configuration/routes.ts` | The setup view and its branding, team, CSV and judge endpoints are scoped to `/api/organizer/setup/:eventId`. Completed events remain readable and reject mutations with `EVENT_COMPLETED`. CSV and judge add/remove remain Setup-only. |
| Live team changes | `apps/api/src/features/configuration/routes.ts` | Setup and Judging support team add, edit, activation, deactivation and deletion. Deactivation or deletion of the presenter clears the stage in the same serializable transaction. `TEAM_HAS_SCORES` protects a team's submitted ballots from deletion, including CSV roster replacement. |
| Setup view and contract | `apps/api/src/features/configuration/service.ts`, `packages/contracts/src/configuration.ts` | `readSetup(db, event)` includes `teams[].submittedBallots` on every team. The schema accepts legacy DTOs without that field during the screen migration. |
| Roster API tests | `apps/api/src/features/configuration/configuration.test.ts` | Covers CSV and input rules, plus HTTP routes backed by rollback-isolated rows in the disposable PostgreSQL test database. |

### 68. [Results API per event](inventory/68-results-api-per-event.md)

| Item | Path | Use |
| --- | --- | --- |
| Organizer results endpoint | `apps/api/src/features/results/routes.ts` | `GET /api/results/:eventId` reads current or past completed events by ID. The response uses the existing `resultsSchema` and `Cache-Control: no-store`. |
| Per-event rubric maximum | `apps/api/src/features/results/routes.ts` | Sums active criterion maxima and passes the sum and active criterion count to `rankResults`. |
| Results route tests | `apps/api/src/features/results/results.test.ts` | Mocked storage covers completed event isolation, mixed criterion maxima, authorization, lifecycle errors, and retirement of the route without an event ID. |

### 69. [Retire COMPETITION_SLUG: bootstrap, importer and config](inventory/69-retire-event-slug.md)

| Item | Path | Use |
| --- | --- | --- |
| Presentation read | `apps/api/src/features/lifecycle/service.ts#loadPresentation` | Reads teams, judges and ballot progress for the event resolved by the lifecycle route. |
| Bootstrap | `apps/api/src/features/configuration/bootstrap.ts` | Creates the organizer and uses the Events service to seed the official RIXON 26 rubric when the database has no events. |
| Workbook import | `scripts/import-rixon-workbook.py`, `apps/api/src/features/configuration/workbook-import.ts` | Previews roster data without storage and applies to a Setup event selected by ID with `--event <id> --apply`. |

### 70. [Organizer bar: Criteria tab, event switcher, read-only banner, danger button](inventory/70-shell-and-primitives.md)

| Piece | Path | Reuse |
| --- | --- | --- |
| Event-scoped organizer shell | `apps/web/src/shared/ui/shell.tsx`, `shell.css` | `WorkspaceShell` uses `basePath` for all five event tabs. `eventSwitcherPath` links the name and supplied edition to Events. `hideTabs` supports the Events index. |
| Past-event notice | `apps/web/src/shared/ui/shell.tsx`, `shell.css` | Pass `readOnly={{ completedDate, currentEvent: { name, path } }}` to hide the main tabs and show the sticky archive note and return link. The caller supplies the display date and current event. |
| Destructive confirmation | `apps/web/src/shared/ui/button.tsx`, `ui.css` | `Button variant="danger"` uses the approved destructive fill and supports the normal button sizes and disabled behavior. Use it for the final Delete team action. |

The legacy `/organizer` links and Setup label are preserved for callers awaiting the event context in spec 71. Judge destinations and status labels are preserved. Every shell now displays the edition it receives.

### 71. [Organizer event context](inventory/71-organizer-event-context.md)

| Piece | Path | Reuse |
| --- | --- | --- |
| Event paths | `apps/web/src/features/organizer-event/event-api.ts` | `organizerEventsPath` links to Events. `eventPaths(id)` returns `controlRoom`, `teams`, `judges`, `criteria` and `results`. |
| Event queries | `apps/web/src/features/organizer-event/event-api.ts` | `useEvents()` returns the events-list query. `useOrganizerEvent()` returns `eventId`, `event`, `currentEvent`, `eventQuery` and `eventsQuery`; mount it inside the event route and organizer session guard. The list and detail share `eventRefresh`. |
| Event mutations | `apps/web/src/features/organizer-event/event-api.ts` | `useCreateEvent(csrfToken)` takes `CreateEventInput`. `useMakeCurrent(csrfToken)` takes the event ID. Both return the event summary and invalidate the event queries. |
| Event-scoped organizer shell | `apps/web/src/features/presentation/organizer-frame.tsx` | Pass `event` and `currentEvent` summaries on event-scoped pages. The Events index passes only `currentEvent`; its workspace links open that event. `logoUrl` can come from the page data. Existing string and status props work until those routes migrate. |
| Past-event navigation | `apps/web/src/features/presentation/organizer-frame.tsx` | Place `<PastEventTabs event={event} />` under the page heading in Results, Teams, Judges and Criteria. It links to the four archived sections, marks the active page and only renders for completed non-current events. |

### 72. [Events screen](inventory/72-events-screen.md)

- `apps/web/src/features/events/route.tsx` registers the session-guarded Events route, roster loading state and event-list error state.
- `apps/web/src/features/events/events.tsx` renders the current event and its counts, other events and the empty state. Its native dialogs use the organizer event mutations to create an event and to make a Setup event current.
- `apps/web/src/features/events/events.css` defines the responsive Events layout and both dialogs using the existing Stage Desk tokens.
- `apps/web/src/features/events/events.test.tsx` covers the route, event actions, new event form and the Make current transition using mocked session and event API responses.

### 73. [Criteria screen](inventory/73-criteria-screen.md)

| Item | Path | Use |
| --- | --- | --- |
| Criteria route | `apps/web/src/features/criteria/route.tsx` | Event-scoped organizer route using the shared organizer shell and past-event tabs. |
| Criteria page | `apps/web/src/features/criteria/criteria.tsx` | Editable rubric, wording-only editor, completed view, scoring totals and CSRF-protected mutations. |
| Criteria layout | `apps/web/src/features/criteria/criteria.css` | Token-based totals, responsive criterion rows, inline fields and confirmation dialog. |
| Criteria tests | `apps/web/src/features/criteria/criteria.test.tsx` | Fetch-backed component tests for rubric totals, order, writes, event modes and recovery from write errors. |

### 74. [Control room on the event's own page](inventory/74-control-room-current-event.md)

- The organizer entry redirects to the current event's control room or Events.
- The control room reuses the organizer event context and loads the active teams, judges and ballot counts from the presentation endpoint.
- Setup and completed events outside the current event show a notice with a link to Events or Results.
- Start judging displays readiness errors from the presentation API.

### 75. [Teams and Judges screens per event, live team changes](inventory/75-organizer-rosters-per-event.md)

- Teams and Judges use the organizer event context at `/organizer/events/:eventId/teams` and `/judges`. Legacy roster URLs redirect to the current event.
- Roster reads, writes, and CSV preview use `/organizer/setup/:eventId`. Team profile links retain the event ID.
- Team rows show the submitted ballot count and support filtering by activity, editing, activating, deactivating, and deleting. CSV import is available in Setup.
- Deletion confirms unscored teams and offers deactivation for scored teams, including when a ballot arrives during confirmation.
- Judge cards retain masked sign-in IDs and account controls. Setup alone allows assignment changes. Completed event rosters are read-only.

### 76. [Results per event and the past-event view](inventory/76-results-and-past-events.md)

- `apps/web/src/features/results/route.tsx` registers event-scoped results and replaces the legacy path with a redirect to current results. It uses the shared organizer event context for event identity and the archive banner.
- `FinalResults` uses the API scoring totals and accepts the shared `PastEventTabs` under its heading. The existing podium, result rows, phone cards, CSV, and print behavior carry over to past events.
- `results.test.tsx` checks event-scoped requests, the waiting state and event-specific control room link, past navigation, the current redirect, and scoring, CSV, and print behavior.

### 77. [Scorecard with each criterion's own scale](inventory/77-scorecard-scale.md)

- `apps/web/src/features/evaluation/evaluation.tsx` reads criterion maxima from the ballot, falls back to five for legacy payloads and passes the maxima to `readUnsentScores`. It reuses the radio group, keyboard scoring, running total, final submission dialog and read-only receipt.
- `apps/web/src/features/evaluation/evaluation.css` lays out the same score targets for each range. Scales above six use two rows on phones, and wide scales move below the description when the panel is narrow. Target height uses `--target` at every viewport.
- `apps/web/src/features/evaluation/evaluation.test.tsx` covers the legacy labels, numbered scales, keyboard bounds, totals, restored picks and per-criterion scores on confirmation and receipt.

### 78. [Judge screen for an event that is not current](inventory/78-judge-event-closed.md)

| Item | Path | Use |
| --- | --- | --- |
| Judge event closure screen | `apps/web/src/features/session/event-closed.tsx`, `session.css` | Uses the sign-in split layout for completed and unopened events, with the event name and message from the existing API error. |
| Judge dashboard refusal handling | `apps/web/src/features/session/judge-frame.tsx` | The shared dashboard failure state opens the event closure screen for a 403 `EVENT_NOT_CURRENT`. The return action signs the judge out using the cached session and redirects to sign-in. |
| Focused tests | `apps/web/src/features/session/event-closed.test.tsx` | Verifies both event statuses, logout and navigation, logout retry, and the other-403 fallback. |

### 79. [Many-events browser suite](inventory/79-e2e-suite.md)

| Item | Path | Use |
| --- | --- | --- |
| Browser harness | `playwright.config.ts`, `e2e/fixtures.ts`, `e2e/data.ts` | Runs against a disposable PostgreSQL database whose name ends in `_e2e`. Resets event and append-only audit data for each test while keeping the worker’s signed-in sessions. Seeds the current RIXON event, with helpers for a second event, a past event, and a mixed score scale. |
| Existing browser coverage | `e2e/judging.spec.ts`, `e2e/organizer.spec.ts`, `e2e/redesign.spec.ts` | Exercises event-scoped organizer screens and APIs, legacy redirects, and the live team roster alongside the locked judge assignments. |
| Multi-event flows | `e2e/multi-event.spec.ts` | Covers copying and editing criteria, changing the current event, former-judge isolation, a 1–10 score scale through results, live roster changes and deletion, completed-event navigation, and responsive layouts. |
| Responsive captures | `output/multi-event/e2e-layouts/` | Captures Events, Criteria, Teams and past-event results at 1440 × 900, 1024 × 768 and 390 × 844 while asserting no page-level horizontal overflow. |

### 80. [Verification pass](inventory/80-verification-pass.md)

Clean-install results, the acceptance audit, product rules, migration rehearsal, duplication review and visual comparisons.
