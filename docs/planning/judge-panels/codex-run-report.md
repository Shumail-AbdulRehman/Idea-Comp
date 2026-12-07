# Judge panels implementation and verification

Specs 89–98 passed in wave order. PitchRank supports 1–20 judges per event. Organizers can add judges while judging is open, and a submitted ballot protects its judge assignment from removal. Results display the one-decimal average and each judge’s total. Exact totals determine ranks and ties.

## Spec status and evidence

| Spec | Status | Evidence |
| --- | --- | --- |
| 89 | Done | All six migrations applied to a fresh schema. PostgreSQL accepted seat 20 and rejected seat 21. The full suite had 336 passing tests. |
| 90 | Done | 17 focused contract tests covered 1, 7 and 20 judges, the upper bound, and decimal averages. The full suite had 341 passing tests. |
| 91 | Done | 71 focused tests covered the capacity and lowest-free-seat rules, live add and remove, draft cleanup, submitted-ballot protection, opening, closing, and seven-judge reads. The full suite had 349 passing tests. |
| 92 | Done | 11 focused tests covered the Events control, event title chips, account label and shared PageHead. Wave 1 had 343 passing tests. |
| 93 | Done | 43 focused roster and configuration tests covered panel sizes, row disclosures and judge credentials. The full suite had 356 passing tests. |
| 94 | Done | 15 focused tests covered ballot filters and closing at 1, 7 and 14 judges. The full suite had 359 passing tests. |
| 95 | Done | 58 focused screen tests covered Events navigation, averages, CSV and page-head consumers. Wave 3 had 362 passing tests. |
| 96 | Done | 18 focused tests covered small and large leaderboard panels, named score chips and gaps in assignment order. Wave 2 had 352 passing tests. |
| 97 | Done | 43 Playwright tests passed, including all five new flows. The full suite had 362 passing unit tests. |
| 98 | Done | A clean install passed 362 unit tests across 44 files, 43 Playwright tests, typecheck, lint and build. The migration rehearsal and final visual review passed. |

Each wave passed the full unit suite, typecheck, lint and build. Unit runs used two workers. Playwright used one worker and the designated Chrome executable. The first browser run exposed a shared fixture session being revoked by a removal test. The test now removes its own replacement judge and checks that account’s revoked session.

The clean checkout installed the lockfile dependencies with `npm ci`. Prisma could not update its read-only home cache, so the matching cached schema engine was copied into the clean checkout before client generation. The installed checkout then ran the verification commands and produced the final build.

## Acceptance re-check

| Spec 88 rule | Verified behavior |
| --- | --- |
| 1. Panel limits and prerequisites | The database and API enforce seat and capacity limits. The browser opened judging with one judge, one active team and one criterion. Lifecycle tests covered missing prerequisites. |
| 2. Add during judging | Adding a sixth judge raised the required ballot count from five to six. |
| 3. Remove only unscored judges | The API refused removal after a submission for an inactive team, cleared drafts for an unscored judge and rejected completed-event writes. The roster showed the refusal reason. |
| 4. Close after every active-team ballot | Both the browser and API blocked closing until the late judge submitted. |
| 5. Rank by total and show the average | The contract, Results UI, CSV and browser verified rounded averages and every judge’s total. The rehearsal preserved exact totals, ties and positions. |
| 6. Keep seat numbers internal | The organizer roster, matrix, leaderboard and judge identity use names, initials or role labels. The checked screen source contains no seat labels. |
| 7. Make Events visible | The global Events link uses the existing calendar icon and secondary button style. Events itself uses the filled active style. |
| 8. Align page actions | Active page-head actions align with the title on desktop and tablet, and stack at full width on phones. Criteria and the organizer team profile also use PageHead. |
| 9. Group event context in the title | Status and current or read-only chips follow the event name and edition. Make current occupies the separate right-side action. |
| 10. Group closing and progress | The ballot block contains the tally, meter, action and reason. The 14-judge list scrolls locally. The team column stayed pinned during matrix scrolling. |
| 11. Simplify team rows | Edit remains visible, and the row disclosure opens activation and deletion with the existing behavior and confirmations. |
| 12. Support longer judge lists | The roster shows a live count, masked login IDs with copy, active-team progress, account actions and submitted-ballot removal reasons. At 20, Add judge is replaced by the capacity explanation. |
| 13. Make Events rows open as a single target | Browser pointer checks navigated from row whitespace. Make current opened its own dialog while the URL stayed on Events. |

All 89–97 completion checks were re-checked against the clean suites, the migration probe, the static search for fixed-panel logic, and the visual review. The specification validator reported zero errors. The documented issue-number and leaf-file warnings remain.

## Migration rehearsal

In an isolated schema of `pitchrank_rehearsal`, Prisma applied the five original migrations. A completed event was seeded with three judges, four active teams and twelve submitted ballots. The judge panel migration widened the check from 1–3 to 1–20. Ranking output before and after was byte-identical, including judge totals.

| Team | Rank | Total | Average |
| --- | ---: | ---: | ---: |
| FieldSense | 1, tied | 14 | 4.7 |
| Ledgerly | 1, tied | 14 | 4.7 |
| Nimbus Clinic | 2 | 12 | 4.0 |
| Parcelpath | 3 | 10 | 3.3 |

## Visual findings and captures

The review reused the shipped type, colors, tokens and component styles. It resolved the low-visibility Events control, detached title chips, misaligned page actions, crowded roster controls, the separated ballot count and closing decision, and overflow from the wide ballot matrix. Chrome confirmed no page-level horizontal scroll at the three sizes. Event tabs, large ballot matrices and wide Results use their own scrolling regions.

The roster check also caught the mobile Add team button appearing below Import CSV. The final mobile order puts Add team first. Results keeps the summary headers on one line at the tablet width. The seven-judge phone table and fourteen-judge matrix have supplementary scrolled captures. No unresolved placement or product-rule mismatch remained in the checked views.

- Shell and PageHead. [Spec 92 captures](../../../output/judge-panels/92/)
- Organizer rosters and row menus. [Spec 93 captures](../../../output/judge-panels/93/)
- Control room and pinned team column. [Spec 94 captures](../../../output/judge-panels/94/)
- Events, Criteria, team profile and Results. [Spec 95 captures](../../../output/judge-panels/95/)
- Judge leaderboard. The archived UI Redesign leaderboard supplied its baseline. [Spec 96 captures](../../../output/judge-panels/96/)
- Browser placement and regression flows. [Spec 97 captures](../../../output/judge-panels/97/)
- Final review of 12 organizer views at 1440 × 900, 1024 × 768 and 390 × 844. The read-only Judges phone capture used the live Judges layout and read-only Results header as its references. [Spec 98 captures](../../../output/judge-panels/98/) · [Nav Redesign baseline](../../../output/nav-redesign/86/)

The disposable visual database contains the expanded fourteen-judge demo and the synthetic seven-judge final used for captures. Login ID regeneration was added to the existing organizer judge update route to support the requested roster action. It retains the judge’s password and revokes their active sessions.

## Run notes

The run used one agent. The session exposed no control to change reasoning effort per spec. Initial workspace inspection included one read-only `git status` while opening the runbook.

[Progress tracker](../../../specs/judge-panels/PROGRESS.md) · [Verification spec](../../../specs/judge-panels/98-verification-pass.md) · [Implementation inventory](../../../specs/judge-panels/INVENTORY.md)
