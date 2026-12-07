# UX overhaul (r5)

The organizer and judge screens get the approved r5 structure, flow and loading behaviour **in the shipped look** (same palette and fonts). Rules: [spec 00](00-ux-overhaul-decisions.md). Design: [`../../design/r5/v3/index.html`](../../design/r5/v3/index.html) · every page: [`../../design/r5/gallery.html`](../../design/r5/gallery.html). Read the [agent guide](AGENT-GUIDE.md), [architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md), [inventory](INVENTORY.md) and [tracker](PROGRESS.md).

| # | Spec | Wave |
| --- | --- | --- |
| 00 | [UX overhaul decisions](00-ux-overhaul-decisions.md) | 0 |
| 01 | [Tokens, motion and browser surfaces](01-tokens-and-motion.md) | 1 |
| 02 | [Results while judging (contract and API)](02-results-while-judging.md) | 1 |
| 03 | [Menu, drawer, dialog and toast primitives](03-menu-drawer-dialog.md) | 2 |
| 05 | [One skeleton per page](05-page-skeletons.md) | 2 |
| 06 | [Shared run-of-show strip](06-run-of-show.md) | 2 |
| 07 | [Sign-in page](07-sign-in.md) | 2 |
| 04 | [One bar, event switcher and tab row](04-shell-bar-and-tabs.md) | 3 |
| 08 | [Frames keep the shell mounted](08-frames-and-loading-flow.md) | 4 |
| 09 | [Events page](09-events-page.md) | 5 |
| 10 | [Setup checklist and the event root](10-setup-checklist.md) | 5 |
| 11 | [Control room](11-control-room.md) | 5 |
| 12 | [Teams and Judges pages](12-teams-and-judges.md) | 5 |
| 13 | [Criteria page](13-criteria-page.md) | 5 |
| 14 | [Results: standings so far and final](14-results-page.md) | 5 |
| 15 | [Judge desk](15-judge-desk.md) | 5 |
| 16 | [Judge teams list](16-judge-teams.md) | 5 |
| 17 | [Team brief](17-team-brief.md) | 5 |
| 18 | [Scorecard restyle and phone dock](18-scorecard.md) | 5 |
| 19 | [Judge leaderboard](19-leaderboard.md) | 5 |
| 20 | [Browser suite for the UX overhaul](20-e2e-suite.md) | 6 |
| 21 | [Verification pass](21-verification-pass.md) | 7 |

## Numbering

Numbers restart at 00 in this folder: the runner reads two-digit spec numbers and the earlier sets used 01–98. Refer to these as "ux-overhaul spec NN".

## Execution order

- W0: 00 (done) · W1: 01, 02 · W2: 03, 05, 06, 07 · W3: 04 · W4: 08 · W5: 09–19 · W6: 20 · W7: 21
- Critical path: 00 → 01 → 03 → 04 → 08 → (any screen) → 20 → 21.

## Open questions

- None blocking. Defaults taken without asking: no new product rules (spec 00 rule 11); the prototype's 1–5 scale stands for each criterion's own highest score; CSV export stays final-only.

## Known gaps

- Deployment is done by the operator with the user's OK. Spec 02 changes the API (results while judging), so the backend needs the usual pull, build and restart; there is no database migration. Back up first per the live-safety rules.
- Validator warnings for specs without GitHub issues, and for leaf screen files no later spec names, are accepted as in earlier sets.
