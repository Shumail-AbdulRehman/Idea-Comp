# v2 · Motion

The judge's score selection, progress numbers, autosave label and view switch appear immediately. No scroll choreography or ambient loops. State feedback remains visible with reduced motion.

| Element | Trigger | Purpose | Property | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- | --- |
| Button or score target | Fine pointer press | Feedback | Scale to 0.97 | 120 ms | Strong ease out | Instant selection or pressed state |
| Confirmation content | Open preview disclosure | State indication | Opacity | 200 ms | Strong ease out | Immediate |
| Standings row | Rank position changes during a future live refresh | Spatial consistency | Brief opacity reveal on the changed row | 120 ms | Strong ease out | Immediate |
| Score summary, draft status and screen navigation | Value or route changes | State indication | None | 0 ms | None | Immediate |

The standings timing is a handoff for the future app. The preview uses fixed sample standings. In the app the confirmation is a focus-managed dialog.
