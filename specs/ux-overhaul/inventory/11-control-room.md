# 11 — Control room

- `features/presentation/presentation.tsx` includes the stage actions, shared run of show, chase list, ballot tally and horizontally scrollable matrix.
- The roster query provides paused sign-ins and inactive pitches. Ballot and presenter counts continue to use the presentation view.
- The existing presenter and lifecycle callback remains the write boundary.
