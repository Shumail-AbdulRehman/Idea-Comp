# Organizer navigation redesign run report

| Spec | Status | Evidence |
| --- | --- | --- |
| 81 | Done | Approved navigation decision and layout. |
| 82 | Blocked | Navigation implemented. Focused tests and manual Chrome checks passed. Six unit failures in files owned by specs 83 and 84 prevent the wave from passing. |
| 83 | Not started | Depends on 82. |
| 84 | Not started | Depends on 82. |
| 85 | Not started | Depends on 83 and 84. |
| 86 | Not started | Depends on 81–85. |

## Verification

- Shell and organizer-frame tests passed, 14 total. No references to the removed past-event tabs or read-only banner class remained in the web source.
- The unit suite using `pitchrank_test` passed 323 of 329 tests. Six failures expected old navigation. Two of those tests also triggered router errors because their isolated route table excluded the new redirect destinations.
- Typecheck, lint and build passed. The browser suite and clean-install verification remain pending under specs 85 and 86.
- Chrome against `pitchrank_dev` verified the Events link, Setup and Completed redirects, the live-event lock and focus restoration in Make current, desktop sticky navigation, and the active tab on phones. All six organizer pages fit 390 px without page-level horizontal scrolling.

| UX finding | Result |
| --- | --- |
| Global navigation mixed account, event identity and event tabs. | Moved event context and tabs to their own header. |
| Non-current event roots exposed notices in place of a destination. | Direct routes open Teams for Setup and Results for Completed. |
| The separate archived banner and in-page tabs duplicated navigation. | A Read only chip and the same event tabs now carry that context. |
| A deep link could begin with the selected tab outside the mobile strip. | The strip reveals the selected tab. Reduced pill padding while keeping 48 px targets. |
| Events row labels, first-use states, a visible Control room heading, and the Judges page's event-specific wording need the screen passes. | Pending under specs 83 and 84. |

The 18 reviewed screenshots are in [output/nav-redesign/82](../../../output/nav-redesign/82), with six pages at 1440×900, 1024×768 and 390×844.

The initial workspace check issued a read-only `git status` alongside the runbook read. No other Git commands were used for this run.
