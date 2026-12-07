# PitchRank UX overhaul run report

Run date 2026-12-07. Five of the 21 implementation specs are Done. Sixteen are Blocked. The blocking dependency starts at spec 03 and reaches the final verification in spec 21. [Progress tracker](../../../specs/ux-overhaul/PROGRESS.md)

## Spec status

| Wave | Spec | Status | Result |
| --- | --- | --- | --- |
| W1 | 01 Tokens and motion | Done | Added the r5 layout and motion tokens, browser surface styles and shared keyframes. Focused tests 2/2. |
| W1 | 02 Results while judging | Done | Added ranked and waiting rows for judging events. Completed results carry final metadata. The contract also reads older completed payloads and supplies that metadata. Contract tests 5/5 and API tests 10/10, including a PostgreSQL route test. |
| W2 | 03 Menu, drawer, dialog and toast | Blocked | The 2.2-second toast lifetime conflicts with a test outside the spec’s owned files. |
| W2 | 05 Page skeletons | Done | Added 12 shapes, the 200 ms delay, and a temporary adapter for old callers. Focused tests 15/15. |
| W2 | 06 Run of show | Done | Added the shared pitch strip, state legend, ballot fill and phone scrolling. Focused tests 2/2. |
| W2 | 07 Sign-in | Done | Implemented the approved two-panel layout and compact phone layout. Focused tests 6/6 and three browser captures. |
| W3 | 04 Shell bar and tabs | Blocked | Requires the shared Menu from 03. |
| W4 | 08 Frames and loading | Blocked | Requires the shell from 04. |
| W5 | 09 Events | Blocked | Requires OrganizerFrame and PageState from 08. |
| W5 | 10 Setup checklist | Blocked | Requires OrganizerFrame, event hooks and PageState from 08. |
| W5 | 11 Control room | Blocked | Requires OrganizerFrame and PageState from 08. |
| W5 | 12 Teams and Judges | Blocked | Requires OrganizerFrame and PageState from 08. |
| W5 | 13 Criteria | Blocked | Requires OrganizerFrame and PageState from 08. |
| W5 | 14 Results page | Blocked | Requires OrganizerFrame and PageState from 08. |
| W5 | 15 Judge desk | Blocked | Requires JudgeFrame and PageState from 08. |
| W5 | 16 Judge teams | Blocked | Requires JudgeFrame and PageState from 08. |
| W5 | 17 Team brief | Blocked | Requires JudgeFrame and PageState from 08. |
| W5 | 18 Scorecard | Blocked | Requires JudgeFrame and PageState from 08. |
| W5 | 19 Judge leaderboard | Blocked | Requires JudgeFrame and PageState from 08. |
| W6 | 20 Browser suite | Blocked | Requires completed screens 09–19. |
| W7 | 21 Verification | Blocked | Requires the full screen set and browser suite. |

Spec 03 requires a toast that dismisses after 2.2 seconds. The existing test checks that it remains mounted and exiting at 2.8 seconds and dismisses at 3 seconds. The spec’s ownership rule prevents updating those assertions. [Spec 03](../../../specs/ux-overhaul/03-menu-drawer-dialog.md) · [Existing toast tests](../../../apps/web/src/shared/ui/primitives.test.tsx)

## Verification

| Wave | Unit tests passed | Typecheck | Lint | Build | Wave status |
| --- | ---: | --- | --- | --- | --- |
| W1 | 364 / 364 | Pass | Pass | Pass | Done |
| W2 | 372 / 372 | Pass | Pass | Pass | Blocked at 03 |
| W3 | 372 / 372 | Pass | Pass | Pass | Blocked at 04 |
| W4 | 372 / 372 | Pass | Pass | Pass | Blocked at 08 |
| W5 | 372 / 372 | Pass | Pass | Pass | Blocked at 09–19 |
| W6 | 372 / 372 | Pass | Pass | Pass | Blocked at 20 |
| W7 | 372 / 372 | Pass | Pass | Pass | Blocked at 21 |

Unit tests used at most two workers and the disposable `pitchrank_test` database. The sign-in visual check used `pitchrank_dev` and one instance of system Chrome. The installed Playwright package drove Chrome after the CLI daemon hit read-only cache and socket paths. The run used one active session for both spec tiers.

The spec validator reported 0 errors and 44 warnings across 22 specs. The whole browser suite, clean install, end-to-end loading audit and inventory rollup remain pending under specs 20 and 21.

## UX findings

| Finding | Status |
| --- | --- |
| The sign-in page carried a fixed event name and decorative pitch numbers. | Replaced them with the approved PitchRank brand panel, headline and context copy. |
| The first capture had a longer desktop paragraph line and excess space below the phone stage. | Matched the desktop text measure and adjusted the phone stage proportions. Recaptured and reviewed all three viewports. |
| The prototype has a current-event line on sign-in. | Omitted because the signed-out API supplies no event status. |
| Sign-in needs a password reveal and accessible controls on phones. | Kept the reveal and verified that every form control was at least 44×44 px at all three viewports. Verified no horizontal page overflow. A rejected login showed an inline error and returned focus to the identifier. |
| Earlier loading screens drew a fake toolbar and reused generic page layouts. | Added page-specific skeletons that render after 200 ms and removed fake chrome. The legacy adapter and route integration remain pending under 08–19. |
| The shared run-of-show strip has no screen consumers yet. | Control room and Judge desk integration remain pending under 11 and 15. |
| The legacy Results page renders a successful judging response using its final-results view. | The direct Results URL can present provisional ranks as final and offer CSV export until spec 14 lands. The API identifies judging results with `final: false`. [Current Results route](../../../apps/web/src/features/results/route.tsx) · [Spec 14](../../../specs/ux-overhaul/14-results-page.md) |
| The shell, organizer and judge screens, and final gallery checks require the blocked specs. | Visual QA for those screens remains pending. |

## Screenshots

Sign-in captures are in [output/ux-overhaul/07/](../../../output/ux-overhaul/07/). Each was compared with the corresponding view in the [approved gallery](../../../design/r5/gallery.html).

- [Desktop 1440 × 900](../../../output/ux-overhaul/07/signin-1440x900.png)
- [Tablet 1024 × 768](../../../output/ux-overhaul/07/signin-1024x768.png)
- [Phone 390 × 844](../../../output/ux-overhaul/07/signin-390x844.png)
