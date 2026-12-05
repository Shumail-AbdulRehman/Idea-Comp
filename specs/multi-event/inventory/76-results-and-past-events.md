# Spec 76 inventory — Results per event and past events

- `apps/web/src/features/results/route.tsx` registers event-scoped results and replaces the legacy path with a redirect to current results. It uses the shared organizer event context for event identity and the archive banner.
- `FinalResults` uses the API scoring totals and accepts the shared `PastEventTabs` under its heading. The existing podium, result rows, phone cards, CSV, and print behavior carry over to past events.
- `results.test.tsx` checks event-scoped requests, the waiting state and event-specific control room link, past navigation, the current redirect, and scoring, CSV, and print behavior.
