# 18 — Scorecard

- `features/evaluation/evaluation.tsx` keeps the existing scoring and storage behavior, uses the shared Dialog for review, and adds a phone dock with the same total and submit state.
- The route uses the score `PageState` skeleton. After a successful submission, the existing receipt is available while the toast shows, then the route returns to the Desk.
- The submitted scorecard retains its read-only values, remarks and submission time.
