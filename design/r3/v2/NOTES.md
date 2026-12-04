# r3 v2 — animate

v1 copied unchanged; motion added at the end of `motion.css`, behaviour at the end of `interact.js`. All r2 motion (dialogs, buttons, toast, on-air dot) applies unchanged to the new screens; the r2 table in `design/r2/v2/NOTES.md` still holds.

| Element | Trigger | Purpose | Property | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| New event / delete / make-current dialogs | Open | Overlay | r2 `pop` + backdrop fade | 220 ms | `--ease-out` | Fade only |
| Team row (organizer) | Activate / deactivate | State indication | opacity of number and name (→ .55) | 180 ms | `ease` | Instant |
| Criterion row | Move up / down | Spatial consistency | `translateY(from)`→0 on both swapped rows | 280 ms | `--ease-out` | Instant |
| Criteria totals | Highest score changed | State indication | r2 `bump` | 180 ms | `--ease-out` | None |

Rejected: animating the criterion edit form open (opened many times while setting up; instant is clearer), list entrance animations on Events (read once, no purpose), crossfading the event switcher (navigation, frequent).
