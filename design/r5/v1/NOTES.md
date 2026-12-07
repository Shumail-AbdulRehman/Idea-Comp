# r5 v1 — gpt-taste (brand fixed to the shipped look)

**Direction.** Same PitchRank ink, white and red, same Geist and Cabinet Grotesk, but one navigation layer instead of three, and every page answers "what do I do next". The dark stage panel and a new run-of-show strip are the two signatures that tie organizer and judge screens together.

**Fixed inputs.** Palette and fonts from `apps/web/src/shared/styles/tokens.css`, per intake ("Evolve current look"). gpt-taste's font roll was skipped; Cabinet Grotesk is on its list anyway.

**How gpt-taste applied to an app (Operate mode).** Kept: wide headings that never wrap past two lines, no meta labels ("SECTION 01"), no dead grid cells, high-contrast buttons, one bold composition per screen. Dropped as marketing-only: AIDA sections, hero imagery, scroll pinning, marquees. Randomised pick (seed = brief length 412 → 412 % 3 = 1): hero = "editorial split" → the stage panel (team left, next action right); component arsenal → "horizontal accordion" became the run-of-show strip (one block per pitch, fills as ballots arrive).

## UX changes, screen by screen

| Screen | Before | Now |
| --- | --- | --- |
| Navigation | Top bar with Events button, then breadcrumb, event title, badges, tabs, then a page title repeating the tab | One bar: logo · event switcher (every event + "All events") · account. One tab row with counts, the event's stage track (Setup → Judging → Closed) and a "Live · updated just now" mark. No breadcrumb, no repeated title |
| Setup (new) | Nothing tells you what is missing; Start judging lives in Control room, which a Setup event does not have; Make current sits in the header and in every Events row | A numbered checklist: Teams, Judges, Criteria, Make current, Start judging. Each step says what is missing and why it is locked. Readiness meter beside it |
| Events | Current-event card plus a list with a Make current button and lock note on every row | Same card; the list is a plain table with stage and outcome. Make current moved into the Setup checklist |
| Control room | Stage, then a half-empty ballots card, a judges list and the matrix | Stage (next action is the red button; Clear stage moved to the ⋯ menu), run-of-show strip, "Who to chase" (only judges who owe, with the exact teams), the ballot tally with Close judging and why it is locked, then the matrix with a sticky team column |
| Teams | Rows with "Member details need review" badge and a Needs review filter | Warning and filter removed. Table: pitch, team, track, members, ballots (while judging), status. Click a row → side drawer to view/edit; no page jump |
| Judges | Every row repeats "Submitted ballots prevent removal" and a "Sign-in enabled" badge | Owes-N under each name, ID with copy, ballots bar, Active/Paused. Remove is a disabled menu item with its reason. Add judge → a one-time credentials card to share |
| Criteria | — | One lock note at the top during judging ("fix wording; order and scale locked") instead of per-row states |
| Results | — | During judging: "Standings so far" uses the real rule — only teams with every ballot in are ranked (by total, ties share a rank); others sit in "Waiting for ballots" |
| Judge desk | Stage, run of show, up next, recent | Same idea, plus the kept "You still owe N ballots" strip, now with a direct Score link per team |
| Judge teams | — | Filters To score / Scored / All; each row's button is the one thing to do (Score or Brief) |
| Scorecard | Shipped layout | Kept: summary left, 10 criteria × 1–5 right, keys 1–5. Restyled only; Submit shows how many are left, then a review dialog |

## Loading

Every page has its own skeleton shaped like it (`SK` in `app.js`: events, setup, control, teams, judges, criteria, results, desk, jteams, brief, score, board). The bar and tabs never unmount; only the content area swaps. Use **Show loading** in the yellow prototype bar to see any page's skeleton.

## Known issues handed to v3

Phone brand mark hidden by an over-broad selector; run-of-show labels truncate on phone; control-room skeleton's right-hand bones invisible on the dark panel; phone scorecard puts the rubric below a tall summary.
