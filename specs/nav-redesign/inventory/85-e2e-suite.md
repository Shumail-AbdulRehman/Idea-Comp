# 85. Browser suite

| Item | Path | Use |
| --- | --- | --- |
| Organizer navigation flows | `e2e/nav-redesign.spec.ts` | Exercises sign-in, Setup and Completed event redirects, the per-event Judges first-use state, and six organizer pages at three viewport sizes. Checks keyboard navigation through the phone tab strip. |
| Organizer sign-in fixture | `e2e/fixtures.ts#signIn` | Waits for the current Control room link in the event navigation. Judge sign-in continues to wait for Desk. |
| Existing workflow suites | `e2e/multi-event.spec.ts`, `e2e/organizer.spec.ts`, `e2e/redesign.spec.ts` | Follow the global Events link and event-scoped tabs while testing event switching, roster editing, results, and mobile layouts. |
| Viewport evidence | `output/nav-redesign/85/` | Holds the Chrome captures created by the navigation viewport test. |
