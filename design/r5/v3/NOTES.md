# r5 v3 — impeccable (critique, then polish)

v2 copied unchanged, then audited against impeccable's craft floor (Operate mode) and checked in screenshots at 1440×900, 1024×768 and 390×844 (`output/ux-overhaul/v3/`, git-ignored).

## Fixed

| Finding | Fix |
| --- | --- |
| Status eyebrow ("On stage · pitch 13 of 20") above the stage name | Name leads; an "On stage" pill, the project and "Pitch 13 of 20" sit under it |
| Current scorecard row used a 3 px left bar (banned side stripe) | Grey row plus the criterion number turning into an ink chip |
| ✓ text glyph used as an icon in the run of show | Drawn check icon |
| Big numbers (podium, ballot tally, score total) rendered grey: a `span` selector also matched them | Selectors scoped to the caption spans only |
| Podium caption wrapped to three lines at 1024 | Total on one line, "average per judge" on its own line |
| "Complete" meant green in tables and ink in the run of show | Ink everywhere means submitted; green only means "done" in Setup |
| "Active" badge on every team row | Plain text; only On stage and Inactive get badges |
| Headings tracked −0.045em (below the −0.04em floor) | −0.04em, balanced wrapping |
| Browser defaults: text selection, scrollbars, caret | Themed from the palette |
| No state for a lost connection on live screens | Offline state: "Reconnecting · last update 40 s ago" in the tab row plus a note on Control room and Desk (prototype bar → Offline) |
| Phone: brand mark hidden, run-of-show labels clipped, desk columns crushed, chevrons wrapping, chase count orphaned | Fixed |
| Phone scorecard: tall summary pushed the rubric down | Summary collapses to the team name; total and Submit dock at the bottom of the screen |
| Control-room skeleton bones invisible on the dark side panel | Lighter bone colour on that panel |
| Teams and Results skeletons had one action bone; pages have two | Bones match the real buttons |
| Standings invented an "average so far" rank | Uses the product rule from `packages/contracts/src/ranking.ts`: ranked only when every judge has submitted, by total, ties share a rank; the rest under "Waiting for ballots" |

## Left as is, on purpose

- Numbered Setup steps and criterion numbers stay: the order carries meaning (impeccable allows numbers when the sequence matters).
- The ballot tally is a big number with a breakdown; on a live control room that number is the content, not decoration.
- Login IDs use monospace: they are codes people read aloud and type.

## Still open for the specs

- Empty states drawn: Judges (0). Teams (0) and Criteria (0) follow the same pattern; they are not drawn.
- Error states shown: offline. Form validation errors use the shipped pattern and are not redrawn.
