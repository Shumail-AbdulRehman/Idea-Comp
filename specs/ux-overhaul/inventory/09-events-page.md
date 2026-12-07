# 09 — Events page

- `features/events/events.tsx` renders the current summary, an all-events table with event-root links, and the New event dialog.
- The route wraps the events query in `PageState` with the events skeleton.
- The create mutation routes to the new event root, where spec 10 selects Setup from the event state.
