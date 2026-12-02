# v2 — animate

v1 copied unchanged, then motion added in `motion.css` and behaviour in `interact.js`. Most elements do not move: scoring happens dozens of times per pitch, so it gets feedback only.

| Element | Trigger | Purpose | Property | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| Buttons, tabs, segmented control | Hover / press | Feedback | background, border, color; `scale(.97)` on press (fine pointer only) | 180 ms, press 100 ms | `ease`, press `--ease-out` | Color only, no scale |
| Score target 1–5 | Pick (pointer or key) | Feedback | background, color, `scale(.97)` press | 120 ms | `--ease-out` | Instant |
| Running total and dock total | Score changes | State indication | `translateY(4px)`→0, opacity .4→1 | 180 ms | `--ease-out` | None |
| Active criterion | Auto-advance after a score | State indication | background, inset rule; scroll into view | 180 ms; smooth scroll | `ease` | Instant scroll |
| On-air dot | Always, while a team is on stage | State indication | expanding `box-shadow` ring | 2.4 s loop | `--ease-out` | Static dot |
| Pitch clock fill | Every second | State indication | `scaleX` | 1 s | `linear` | Steps, no transition |
| Pitch clock past 7:00 | Threshold | State indication | fill and time turn red | instant | — | Same |
| Run-of-show slice | Presenter changes | Spatial consistency | `flex-grow` (accordion exception) | 280 ms | `--ease-in-out` | Instant |
| Stage name | Presenter changes | Preventing a jarring change | opacity, `translateY(6px)`→0 | 220 ms | `--ease-out` | None |
| Confirmation dialog | Open | Overlay | opacity, `scale(.96)`→1; backdrop fade | 220 ms | `--ease-out` | Fade only |
| Toast | Ballot submitted / presenter advanced | Feedback | `translateY(140%)`↔0, opacity; exits the way it came | 220 ms | `--ease-out` | Fade only |

Rejected: count-up animation on totals and leaderboard scores (data being read must not move), row reordering on the leaderboard during refresh (it would move under the reader every 4 seconds), page transitions (frequent navigation).

Tokens: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--d-press 120ms`, `--d-state 180ms`, `--d-overlay 220ms`, `--d-layout 280ms`.

Interactive in the review: keys 1–5 score and advance, the criteria map jumps, the confirmation lists the real picks, organizer **Bring … on stage** advances the presenter, segmented filters toggle.
