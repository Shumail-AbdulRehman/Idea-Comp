# Spec 80 inventory — Verification pass

## Clean-install gates

`npm ci` installed 490 packages into an absent `node_modules` directory. The unit suite passed 332 tests in 42 files. The browser suite passed 33 tests, including all 11 multi-event flows, in 2.2 minutes with system Chrome and a freshly created disposable `pitchrank_e2e` database. Typecheck, lint and build exited zero. The focused spec 60 run with `PITCHRANK_TEST_DATABASE_URL` unset exited zero with all seven cases skipped.

## Acceptance audit for specs 60–79

The clean gates above rechecked the repeated whole-suite, typecheck, lint and build criteria in each spec. The rows below record each spec’s individual acceptance checks against the current tree.

| Spec | Evidence rechecked |
| --- | --- |
| 60 | `multi-event-schema.test.ts` covers the unique current slot, highest-score limits and accepted endpoints, non-demo selection and five-point backfill. The unset-environment skip and the rehearsal below covered both deployment checks. |
| 61 | `events.test.ts` in contracts checks blank names, unknown keys, winner eligibility and ordered lists. `criteria.test.ts` in contracts checks integer bounds, empty edits, duplicate order IDs and all three status modes. |
| 62 | `ballot.test.ts` in contracts checks the 0 and 11 rejections, 10 acceptance and legacy default of 5. `ranking.test.ts` covers previous ranking behavior and the 55/165 maxima and percentages. |
| 63 | `event-scope.test.ts` covers missing, malformed and unknown lookups, completed-write refusal, starting with a custom criterion, zero-criterion refusal, and current, completed, Setup, paused and unassigned judge outcomes. The presentation routes have no legacy selector. |
| 64 | `ballot.test.ts` in the API covers the 10-point acceptance, both out-of-range rejections, returned maxima and inactive teams. `judge-read.test.ts` covers 5 + 5 + 10, service guards and standings totals. Neither the legacy selector nor literal multiplication by 5 occurs in the three scoped API features. |
| 65 | `events.test.ts` in the API checks list ordering, counts, responses for organizers, judges and signed-out callers, copied and empty criteria, absence of copied teams or judges, unique slugs, first-event promotion and outcomes of allowed and refused switches. |
| 66 | `criteria.test.ts` in the API checks Setup mutations and updated totals/order, wording-only judging and structural refusal, completed-write refusal, bad reorder IDs, organizer-only access and unknown events. |
| 67 | `configuration.test.ts` covers live roster mutations and presenter clearing, counted submissions and both deletion outcomes, completed-write refusal, Setup-only CSV and judge changes, and per-event pitch numbers. Neither roster module has the legacy selector. |
| 68 | `results.test.ts` in the API checks results for two distinct completed events, Setup and judging refusals, unknown events, organizer-only access and the 55/165 maxima. |
| 69 | `lifecycle.test.ts` asserts the updated incomplete-setup message. `workbook-import.test.ts` checks explicit event routing and judging refusal. `host.test.ts` covers unknown config keys. No retired selector or lookup appears in TypeScript under `apps` or `packages`. |
| 70 | `shell.test.tsx` covers the five organizer tabs, switcher name and Setup status, read-only banner/link and hidden main tabs, and judge tabs without a switcher. `primitives.test.tsx` covers danger styling. Both scoped CSS files have zero raw hex colors. |
| 71 | `event-api.test.tsx` covers all five paths, URL-selected and current events, CSRF-protected POSTs and list invalidation. `organizer-frame.test.tsx` covers the judging tabs and Admin detail, the past banner and return link, and separate past navigation. |
| 72 | `events.test.tsx` covers the current panel with counts, completed and Setup actions, create payload and redirect, empty-name error, live-switch lock and successful switch, and the empty state. |
| 73 | `criteria.test.tsx` covers 55-point totals, saved reordering and disabled boundary actions, a 10-point edit, confirmed removal, wording-only judging, the locked-points indicator and read-only completed state. |
| 74 | `presentation.test.tsx` covers current and empty organizer redirects, the stage and Close judging, and a Setup notice with no presentation request. The control-room source has no official-rubric wording. |
| 75 | `setup.test.tsx` covers enabled live add, hidden live CSV, event-scoped activation and deactivation, both deletion paths and the 409 transition, inactive filtering, completed rosters and the legacy Teams redirect. |
| 76 | `results.test.tsx` in the web app covers event-ID requests and winners, a 409 waiting state, archive links, current-mode navigation and the legacy Results redirect. |
| 77 | `evaluation.test.tsx` covers the old five labels, ten numbered options, keyboard entry of 10 with 0, out-of-range key refusal and the 55-point total. |
| 78 | `event-closed.test.tsx` covers both event-closure states, logout, and preservation of the general unavailable view for `NOT_ASSIGNED`. |
| 79 | The fresh database browser gate ran 33 tests, including one test for each of the 11 listed flows. No legacy selector appears in Playwright config or E2E TypeScript. |

The acceptance checklist evidence matches the checked criteria. See below for implementation differences identified during the separate design and duplication review.

## Spec 59 product rules

Authenticated checks against the built app on disposable `pitchrank_dev` verified sole current-event selection, completed and Setup organizer reads, completed results and Setup results refusal, all three criterion modes, an active 55-point rubric, distinct three-judge panels, and an error-only `EVENT_NOT_CURRENT` response naming RIXON 26 for each of five former-judge read endpoints. That judge also received a 403 from organizer Events. The clean browser suite exercised the writes and critical flows. Where a product detail is separately covered by a targeted test or database check, the table identifies it.

| Rule | Current evidence |
| --- | --- |
| 1. One current event and judge isolation | Authenticated organizer Events reported exactly one current event and multiple readable events. The former judge could see their event-closure screen and received no event data from the dashboard, team list, team detail, ballot and standings APIs. |
| 2. Make current | Browser switching flow covers the judging lock and a successful switch after closing. The Events API test checks first-event promotion, completed-target refusal and the surviving single current row. |
| 3. Setup event and copy source | Browser creation flow copies RIXON criteria and opens the new event’s Criteria page. API tests check the optional edition, copied order and maxima, empty option and empty team/judge rosters. |
| 4. Fresh judge accounts and closure | The built app showed the completed-event closure and distinct IDs across two event panels. Browser judge replacement returns a fresh ID. Scoped API and component tests check the Setup event’s unopened message. |
| 5. Three judges | The authenticated APIs gave three members for both panels. The lifecycle test and database seat constraint enforce panel size. |
| 6. Criterion editing by status | Authenticated API reads yielded `full`, `wording` and `none`. Browser flows cover Setup editing and live wording. Criteria API, scoring contracts and lifecycle tests cover 2–10, the default, completed locks and the custom criterion required to start. |
| 7. Team changes and deletion | Browser flows cover live add, deactivate, reactivate and both delete outcomes. The PostgreSQL-backed roster API tests verify stage clearing, unique event-local pitch numbers, Setup-only CSV and completed-write refusal. |
| 8. Judge controls | The browser suite covers pausing/resuming access and the Setup-only assignment lock. The PostgreSQL-backed roster tests cover rename, password reset and add/remove constraints. |
| 9. Read-only past event | Playwright opened past RIXON 26 with the archive banner and links, no main tabs and no roster mutation buttons. Component tests check all four tab destinations. |
| 10. Retired environment selector | The runtime TypeScript scan returned no `COMPETITION_SLUG` or `currentCompetition`. The migration rehearsal promoted the newest real event. |
| 11. Per-criterion scale | The authenticated live rubric summed to 55. The clean browser suite checked ten numbered score targets and 55/165 Results maxima. Component tests verify the five labels on a 1–5 scale. |

## Migration rehearsal

The run brief substitutes a synthetic completed RIXON 26 on `pitchrank_rehearsal` at `127.0.0.1:55433`. The first Prisma `migrate deploy` used the four original migrations in a scratch migration directory. After SQL seeded RIXON 26 with a completed panel, an older real Setup event and a newer demo event, a second `migrate deploy` applied `20261204000000_multi_event` to the same disposable database. RIXON 26 remained completed and became the sole current event. Both comparison events remained non-current. Every existing criterion received the maximum of 5.

| Measure | Before | After |
| --- | ---: | ---: |
| Judges | 3 | 3 |
| Teams | 3 | 3 |
| Criteria | 10 | 10 |
| Ballots, all submitted | 9 | 9 |
| Scores | 90 | 90 |
| Northstar, first | 140 | 140 |
| Kiln, tied second | 130 | 130 |
| Fieldline, tied second | 130 | 130 |

The per-judge totals were 50/50/40 for Northstar and 50/40/40 for Kiln and Fieldline. The second-place tie stayed in pitch order. The checksum of the 90 ballot/criterion/point tuples matched before and after.

## Duplication and design review

- Event resolution uses `lifecycle/event-scope.ts` for current and by-ID reads. The other competition reads are the Events index, slug uniqueness for creation and a bootstrap existence check.
- The modal primitive is the native `<dialog>`. Events, Criteria and Teams use `.pr-dialog` from shared styles with feature-local layout. Evaluation and the Control room keep their pre-existing native dialog classes.
- The raw-color scan found zero hex, RGB/RGBA or HSL/HSLA literals in application source outside the token definitions.
- Spec 80’s scope calls for zero literal `* 5` maxima. `packages/contracts/src/ranking.ts` retains one documented legacy fallback under spec 62. Every application caller passes the real active-rubric maximum. This was checked in Events winner summaries, Standings and Results.

Six screens were captured for the app and approved prototype at 1440 × 900, 1024 × 768 and 390 × 844. All 18 app captures had document and body widths equal to the viewport. The 36 PNGs are in `output/multi-event/80-verification/`.

| Screen | Differences observed |
| --- | --- |
| Organizer shell | At 390 px the app hides the wordmark, preserves a shortened account label and may truncate the event name. The prototype prioritizes the full event name and wordmark. The app’s standard page headings land 14 px lower, and the past Results heading lands 19 px lower. |
| Events | Desktop hierarchy and section placement match. Other-event dates, counts and winners vary with the fixture. On phones the app’s fixed roster action height and shell use more vertical space. |
| Criteria, Setup and judging | Heading, totals and list align at desktop widths. The Setup prototype displays an inline edit form by default, while the app opens it on demand. Mobile has wider page insets and more row space. The judging view exposes wording edits and retains the Points locked indicator. |
| Teams, judging | The prototype shows Import CSV. The app hides it as required by spec 59 rule 7 and spec 75, leaving Add team as the sole header action. On phones the app uses taller filter and row action targets. |
| Past event | Spec 76 keeps the shared Results presentation. The app shows a podium, percentages and its compact standings layout. The prototype begins with the standings table immediately below the archive navigation. |
| Judge event ended | The spec 78 implementation shows Completed without the prototype’s edition or completion date because the judge guard response supplies only the event name and status message. Copy follows that guard response. |

The inventory folds in each of the 21 fragments from 60 through 80. The status and checklist updates are in the spec and progress tracker.
