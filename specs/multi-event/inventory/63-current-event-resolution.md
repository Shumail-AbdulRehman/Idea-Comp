# Spec 63 inventory — Current event resolution

| Item | Path | Use |
| --- | --- | --- |
| Event lookup | `apps/api/src/features/lifecycle/event-scope.ts` | `findCurrentEvent(db)` allows a missing current event. `requireCurrentEvent(db)` and `requireEventById(db, eventId)` require an event and return 404 when it is unavailable. |
| Completed event guard | `apps/api/src/features/lifecycle/event-scope.ts` | `assertEventNotCompleted(event)` rejects writes to a completed event with 409 `EVENT_COMPLETED`. |
| Presentation routes | `apps/api/src/features/lifecycle/routes.ts` | Resolve the current event inside the transaction. Starting judging requires three active judges, an active team and an active criterion. |
| Judge assignment guard | `apps/api/src/features/session/boundary.ts` | Requires an active judge's assignment to the given event. An assignment to another event produces 403 `EVENT_NOT_CURRENT` with a message naming the event. |
| Resolution and route tests | `apps/api/src/features/lifecycle/event-scope.test.ts` | Exercises lookup errors, current-event presentation routes, the start rule and judge assignment outcomes with mocked storage. |
