# Spec 71 inventory

| Piece | Path | Reuse |
| --- | --- | --- |
| Event paths | `apps/web/src/features/organizer-event/event-api.ts` | `organizerEventsPath` links to Events. `eventPaths(id)` returns `controlRoom`, `teams`, `judges`, `criteria` and `results`. |
| Event queries | `apps/web/src/features/organizer-event/event-api.ts` | `useEvents()` returns the events-list query. `useOrganizerEvent()` returns `eventId`, `event`, `currentEvent`, `eventQuery` and `eventsQuery`; mount it inside the event route and organizer session guard. The list and detail share `eventRefresh`. |
| Event mutations | `apps/web/src/features/organizer-event/event-api.ts` | `useCreateEvent(csrfToken)` takes `CreateEventInput`. `useMakeCurrent(csrfToken)` takes the event ID. Both return the event summary and invalidate the event queries. |
| Event-scoped organizer shell | `apps/web/src/features/presentation/organizer-frame.tsx` | Pass `event` and `currentEvent` summaries on event-scoped pages. The Events index passes only `currentEvent`; its workspace links open that event. `logoUrl` can come from the page data. Existing string and status props work until those routes migrate. |
| Past-event navigation | `apps/web/src/features/presentation/organizer-frame.tsx` | Place `<PastEventTabs event={event} />` under the page heading in Results, Teams, Judges and Criteria. It links to the four archived sections, marks the active page and only renders for completed non-current events. |
