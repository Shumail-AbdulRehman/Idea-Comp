# PitchRank UX overhaul run report

Completed 2026-12-08. Specs 00–21 are Done. The clean verification passed 380 unit tests, 58 browser tests, typecheck, lint and build. [Progress tracker](../../../specs/ux-overhaul/PROGRESS.md)

## Spec status

| Wave | Spec | Status | Result |
| --- | --- | --- | --- |
| W0 | 00 | Done | Recorded 11 approved product and design decisions. |
| W1 | 01 | Done | r5 layout and motion tokens, browser surfaces and reduced-motion behavior. |
| W1 | 02 | Done | Organizer Results contract and API support live standings and waiting teams. |
| W2 | 03 | Done | Shared menu, drawer, dialog and toast. |
| W3 | 04 | Done | Shared bar, event switcher, tabs, lifecycle and freshness. |
| W2 | 05 | Done | Twelve delayed page skeletons. |
| W2 | 06 | Done | Shared run-of-show strip and pitch labels. |
| W2 | 07 | Done | Responsive sign-in and shared credential form. |
| W4 | 08 | Done | Persistent role frames, cached page content and freshness reporting. |
| W5 | 09 | Done | Events list, current event card and new-event flow. |
| W5 | 10 | Done | Five-step Setup and lifecycle-aware event root. |
| W5 | 11 | Done | Control room, stage commands, chase list, tally and ballot matrix. |
| W5 | 12 | Done | Organizer rosters, drawers and judge credentials. The browser-discovered edit regression was fixed here. |
| W5 | 13 | Done | Criteria layout, lifecycle locks and scoped editing. |
| W5 | 14 | Done | Provisional and final results with final-only export. |
| W5 | 15 | Done | Desk, owed-ballot links and shared pitch strip. |
| W5 | 16 | Done | Judge team list, filters, search and ballot actions. |
| W5 | 17 | Done | Responsive team brief, registration fields and roster. |
| W5 | 18 | Done | Scorecard, phone dock, review and submitted receipt. |
| W5 | 19 | Done | Judge leaderboard and waiting actions. |
| W6 | 20 | Done | Updated legacy browser flows and passed all 15 overhaul flows. |
| W7 | 21 | Done | Clean rerun, acceptance recheck, loading audit, gallery comparison and inventory rollup. |

## Verification

| Wave | Unit tests | Browser tests | Typecheck, lint and build |
| --- | ---: | ---: | --- |
| W1 | 364/364 | — | Passed |
| W2 | 377/377 | — | Passed |
| W3 | 374/374 | — | Passed |
| W4 | 382/382 | — | Passed |
| W5 | 380/380 | — | Passed |
| W6 | 380/380 | 58/58 | Passed |
| W7, after `npm ci --no-audit --no-fund` | 380/380 | 58/58 | Passed |

W6 and W7 ran unit tests with two workers against `pitchrank_test` and Playwright with one system Chrome worker against `pitchrank_e2e`. The browser total includes all 15 overhaul scenarios. Separately, 14/14 delayed-read and polling probes passed. Four more probes checked sign-in, both roles' navigation and access to the approved gallery and prototype from disk. [Browser suite](../../../specs/ux-overhaul/20-e2e-suite.md) · [Verification detail](../../../specs/ux-overhaul/21-verification-pass.md) · [Consolidated inventory](../../../specs/ux-overhaul/INVENTORY.md)

The spec validator reported one stale reference and 59 warnings. Spec 06's `Reuses` entry points to the old judge run-of-show file, which spec 15 deliberately removed after migrating the Desk. [Spec 06](../../../specs/ux-overhaul/06-run-of-show.md) · [Spec 15](../../../specs/ux-overhaul/15-judge-desk.md)

## Findings fixed

| Finding | Resolution |
| --- | --- |
| The scorecard browser test used exact text for names that now render with decorative initials. | The assertion checks the named team roster. The test confirms local draft persistence, one write on confirmation and an immutable ballot. |
| The password-reset scenario revoked the judge session reused by the next scoring flow. | The reset now uses the third judge, who has no shared browser session. |
| Clicking Edit team details could submit the original team data and close the drawer. | The edit handler cancels the opening click's default action. The browser regression verifies that only Save writes and that its PATCH contains the edited title. |
| The older UI could present judging results as final and offer export. | Standings so far marks provisional ranks and includes waiting teams. Print and CSV export appear once judging closes. |
| The earlier scorecard summary duplicated totals on phones. | The fixed dock keeps the total, count and submit action visible while scoring. |

## Findings recorded in the final audit

- A slow session read still uses the legacy loading adapter before the shell mounts. Events, Setup, Judges and Criteria can briefly show the wrong skeleton. Once the session resolves, each delayed page query shows its own skeleton and cached content stays in place on refetch.
- Setup's Make current dialog still has a feature-local native implementation alongside the shared Dialog. The duplication sweep found no other native modal implementation outside shared UI, no raw frontend colour literals outside the tokens file, and no member-review badge or filter.
- At 390 px, Criteria can split two-digit ordinals over two lines, and the provisional standings table can split the Total header. The 45 final viewport captures passed the horizontal page overflow check.
- CSV import remains Setup-only. Final results for the current event retain Reopen judging. The signed-out form retains the password reveal and has no live-event caption. These differences from the prototype follow the existing product behavior. [Gallery differences](../../../specs/ux-overhaul/21-verification-pass.md#gallery-differences)

## Screenshots

| Capture | Location |
| --- | --- |
| Approved reference | [r5 gallery](../../../design/r5/gallery.html) · [reference captures](../../../output/ux-overhaul/v3/) |
| Earlier shell, sign-in and loading checks | [04 Shell](../../../output/ux-overhaul/04/) · [07 Sign-in](../../../output/ux-overhaul/07/) · [08 Frames](../../../output/ux-overhaul/08/) |
| Earlier organizer screen checks | [09 Events](../../../output/ux-overhaul/09/) · [10 Setup](../../../output/ux-overhaul/10/) · [11 Control room](../../../output/ux-overhaul/11/) · [12 Teams and Judges](../../../output/ux-overhaul/12/) · [13 Criteria](../../../output/ux-overhaul/13/) · [14 Results](../../../output/ux-overhaul/14/) |
| Earlier judge screen checks | [15 Desk](../../../output/ux-overhaul/15/) · [16 Teams](../../../output/ux-overhaul/16/) · [17 Brief](../../../output/ux-overhaul/17/) · [18 Scorecard](../../../output/ux-overhaul/18/) · [19 Leaderboard](../../../output/ux-overhaul/19/) |
| Browser suite and final gallery comparison | [20 Browser captures](../../../output/ux-overhaul/20/) · [21 Final captures](../../../output/ux-overhaul/21/) |

The final folder has 15 screenshots at each of 1440×900, 1024×768 and 390×844.
