# 15 — Judge desk

- `features/dashboard/dashboard.tsx` renders the stage, owed-ballot links, the shared run of show, the next three pitches and recent ballots.
- The route composes the existing dashboard and roster queries under `JudgeFrame`. `PageState` preserves loaded content during polling and reports connection status.
- The Judge API exposes active teams and three recent scores. The strip shows a score when that read supplies one. The on-stage score can also come from the judge's own submitted ballot.
