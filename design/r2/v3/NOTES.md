# v3 — impeccable (critique, then polish)

v2 copied unchanged, then one critique round over all screens at 1440×900, 1024×768 and 390×844, and one fix batch. Mode: Operate. No horizontal overflow at any size; no console errors; the scorecard, confirmation and stage-advance paths were driven in Chromium.

## Fixed

| Finding | Priority | Fix |
| --- | --- | --- |
| Submitted scorecard showed a different team from the one just submitted | P1 misleading state | Submitted state keeps the team; the next action points to the owed ballot (Kiln, pitch 09) |
| Results screen top bar said "Judging open" | P1 misleading state | Shell takes the event state; Results shows "Judging closed" in green |
| Judge progress rows collapsed into three lines on desktop | P2 layout | A shared `.meter` rule spanned all columns; scoped it back |
| Sign-in error wrapped mid-sentence around the bold `PR-` | P2 copy/layout | One text node; copy now explains the ID shape |
| Phone run of show hid the team on stage off-screen | P2 responsive | Strip scrolls to the current slice; right-edge fade says it scrolls |
| Tertiary text `#6A7386` was borderline on the gray canvas | P3 contrast | Darkened to `#5F687B` (≥4.9:1 on canvas) |
| Awaiting cards truncated longer names | P3 | Wider minimum card width |

## Left open (for implementation)

- The phone scorecard hides the criteria map; the dock shows total and count only. Acceptable because keys are a desktop path, but worth testing with judges.
- Matrix "Missing only" and list filters toggle state in the prototype but do not filter rows.
- Cabinet Grotesk loads from Fontshare in the prototype; the app must self-host it (check the licence) or fall back to Geist 800.

## Change after approval

- 2026-12-02 — Removed the pitch clock from the judge desk, scorecard and control room at the user's request: no time is shown for any team. The clock styles and the `tick` script stay unused in this prototype and must not be implemented.
