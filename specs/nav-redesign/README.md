# Organizer navigation redesign

Specs 81–86 fix the organizer navigation after the many-events release: a global top bar with **Events**, and an event header with that event's own tabs (Control room, Teams, Judges, Criteria, Results), plus a UI/UX pass on every organizer screen. Decision: [spec 81](81-navigation-decision.md). Read the [agent guide](AGENT-GUIDE.md), [architecture](ARCHITECTURE.md), [design system](DESIGN-SYSTEM.md), [inventory](INVENTORY.md) and [tracker](PROGRESS.md).

| # | Spec | Wave |
| --- | --- | --- |
| 81 | [Navigation decision](81-navigation-decision.md) | 0 |
| 82 | [Global top bar, event header and event tabs](82-organizer-navigation.md) | 1 |
| 83 | [Events and Criteria: UX pass](83-events-criteria-ux.md) | 2 |
| 84 | [Control room, Teams, Judges, Results: UX pass](84-event-pages-ux.md) | 2 |
| 85 | [Browser suite](85-e2e-suite.md) | 3 |
| 86 | [Verification pass](86-verification-pass.md) | 4 |

## Execution order

- W0: 81 (done) · W1: 82 · W2: 83, 84 · W3: 85 · W4: 86

## Known gaps

- Deployment is done by the operator after spec 86, the same way as the multi-event release (frontend only: push to `main`; no database change).
- Validator warnings for specs without GitHub issues and for leaf screen files that no later spec names are accepted, as in the multi-event set.
