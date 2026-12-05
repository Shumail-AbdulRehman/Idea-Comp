# Spec 79 inventory

| Item | Path | Use |
| --- | --- | --- |
| Browser harness | `playwright.config.ts`, `e2e/fixtures.ts`, `e2e/data.ts` | Runs against a disposable PostgreSQL database whose name ends in `_e2e`. Resets event and append-only audit data for each test while keeping the worker’s signed-in sessions. Seeds the current RIXON event, with helpers for a second event, a past event, and a mixed score scale. |
| Existing browser coverage | `e2e/judging.spec.ts`, `e2e/organizer.spec.ts`, `e2e/redesign.spec.ts` | Exercises event-scoped organizer screens and APIs, legacy redirects, and the live team roster alongside the locked judge assignments. |
| Multi-event flows | `e2e/multi-event.spec.ts` | Covers copying and editing criteria, changing the current event, former-judge isolation, a 1–10 score scale through results, live roster changes and deletion, completed-event navigation, and responsive layouts. |
| Responsive captures | `output/multi-event/e2e-layouts/` | Captures Events, Criteria, Teams and past-event results at 1440 × 900, 1024 × 768 and 390 × 844 while asserting no page-level horizontal overflow. |
