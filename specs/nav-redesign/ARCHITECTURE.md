# Architecture — organizer navigation redesign

Unchanged from [`../multi-event/ARCHITECTURE.md`](../multi-event/ARCHITECTURE.md) except the organizer shell:

- `apps/web/src/shared/ui/shell.tsx` renders two organizer layers: the **global bar** (brand, Events, account) and, when given an event, the **event header** (breadcrumb, name, edition, status, current / read-only marker, action slot, event tabs). The judge bar is untouched.
- `apps/web/src/features/presentation/organizer-frame.tsx#OrganizerShell` is the only place that decides which event tabs show and which header action appears. Pages pass `event` and `currentEvent`, nothing else.
- Event tab paths come from the path helper in `apps/web/src/features/organizer-event/event-api.ts`.
- Web routes are unchanged except: `/organizer/events/:eventId` for a non-current event redirects to its Teams (Setup) or Results (Completed).

| File | Owner |
| --- | --- |
| `shell.tsx`, `shell.css`, `organizer-frame.tsx`, the five organizer `route.tsx` files | 82 |
| Events and Criteria page components | 83 |
| Control room, Teams/Judges, Results page components | 84 |
| `e2e/*` | 85 |
