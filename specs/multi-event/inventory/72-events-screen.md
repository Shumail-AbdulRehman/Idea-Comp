# Spec 72 — Events screen

- `apps/web/src/features/events/route.tsx` registers the session-guarded Events route, roster loading state and event-list error state.
- `apps/web/src/features/events/events.tsx` renders the current event and its counts, other events and the empty state. Its native dialogs use the organizer event mutations to create an event and to make a Setup event current.
- `apps/web/src/features/events/events.css` defines the responsive Events layout and both dialogs using the existing Stage Desk tokens.
- `apps/web/src/features/events/events.test.tsx` covers the route, event actions, new event form and the Make current transition using mocked session and event API responses.
