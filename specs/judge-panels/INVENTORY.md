# Inventory — judge panels + UX fixes

Everything in [`../multi-event/INVENTORY.md`](../multi-event/INVENTORY.md) and [`../nav-redesign/INVENTORY.md`](../nav-redesign/INVENTORY.md) still applies. Key pieces: `WorkspaceShell`, `AccountMenu` (`apps/web/src/shared/ui/shell.tsx`), `OrganizerShell` (`apps/web/src/features/presentation/organizer-frame.tsx`), `Button`, `Badge`, `Panel`, `Segmented`, `rankResults`/`rankStandings` (`packages/contracts/src/ranking.ts`), `assertSetup` and `readSetup` (`apps/api/src/features/configuration/service.ts`), event scope helpers (`apps/api/src/features/lifecycle/event-scope.ts`). The implementation records below also link to their [source fragments](inventory/).

## Implementation records

### [89. Judge panel schema](inventory/89-panel-schema.md)

- The judge panels migration widens the existing seat check to 1–20 and retains the per-event unique seat constraint.
- The Prisma schema documents the internal order. A PostgreSQL test checks that seat 20 succeeds and seat 21 is rejected.

### [90. Ranking averages and panel limits](inventory/90-ranking-average.md)

- `MAX_PANEL_SIZE` is shared by ranking, dashboard and results validation.
- `rankResults` and `resultsSchema` carry `average` for each placed team. Totals still determine rank and ties.

### [91. Panel API rules](inventory/91-panel-api-rules.md)

- Event setup allocates the first free seat and accepts judge changes during judging. Removal checks all submitted ballots and clears unsubmitted drafts in the same transaction.
- Setup responses carry submitted ballot counts across all teams and active teams for each judge.
- Opening and closing judging use the live assignment count. Results project the ranked average and judge reads return the live panel size.

### [92. Organizer shell and page heads](inventory/92-shell-and-page-head.md)

- The organizer bar uses the shared Button with a calendar icon and an active state for Events. Its route keeps native link behavior.
- The event title includes status and context chips. The action has its own slot to the right.
- `PageHead` provides the shared title, optional help and action layout. On phones its action uses the full available width.

### [93. Judges and Teams screen layouts](inventory/93-judges-and-teams-screens.md)

- Judges use a responsive roster table with a panel counter, masked IDs and copy, active-team ballot progress, a row action disclosure and an inline reason for protected assignments.
- Judge ID regeneration uses the existing organizer judge update route. It keeps the password and revokes sessions when the ID changes.
- Teams share the organizer page heading. Edit remains visible, with activation and deletion accessible from the row action disclosure.

### [94. Control room for variable panels](inventory/94-control-room.md)

- The ballot progress panel groups the submission tally, progress meter and Close judging action with its live reason.
- Judge progress scrolls inside its named list past eight judges. The matrix uses judge initials with their accessible full names and a pinned team column inside its own scroller.
- Setup and completed actions use PageHead. Stage controls and the ballot visibility rules are retained.

### [95. Events, Criteria and Results](inventory/95-events-and-results.md)

- Other Events rows extend a single link across the row. Make current retains its separate button, lock hint and dialog.
- Events, Criteria, the organizer team profile and Results use the shared PageHead. Results shows total and average on the podium, every judge's named totals in the standings, and the average in CSV exports.
- Wide score tables scroll within the standings panel. Smaller panels keep the compact phone rows.

### [96. Judge standings](inventory/96-judge-standings.md)

- Awaiting teams use the real panel, including gaps in internal order. Panels larger than seven show a compact count.
- Score breakdowns use You or the judge's initials and expose full names. Large panels use the existing score disclosure at every width.
- The judge dashboard fixture represents a seven-judge event.

### [97. Browser coverage for judge panels](inventory/97-e2e-suite.md)

- The database-backed browser suite covers a one-judge start, a live panel addition that gates closing, the protected scored judge, six-judge Results and responsive action placement.
- Existing tests use the row action disclosure and the current-results CSV header. Their screenshots go under output/judge-panels/97/ with dedicated folders by flow.

### [98. Verification pass](inventory/98-verification-pass.md)

- A clean npm install, 362 unit tests across 44 files, 43 Playwright tests, typecheck, lint and build passed.
- The fresh-schema test verified that seat 20 succeeds and seat 21 fails. The checksum of every applied migration matched its checked-in SQL.
- A completed three-judge rehearsal event kept every ranking row, total, tie, average and judge breakdown after the migration. The ranked totals were 14, 14, 12 and 10.
- The final Chrome review produced 36 captures across 12 organizer views at 1440 × 900, 1024 × 768 and 390 × 844. Two supplementary captures show internal scrolling in the ballot matrix and seven-judge Results.
- Spec and rule evidence, visual findings and capture links are in the [run report](../../docs/planning/judge-panels/codex-run-report.md).
