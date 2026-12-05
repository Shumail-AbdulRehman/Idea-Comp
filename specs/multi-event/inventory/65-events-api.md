# Spec 65 inventory — Events API

| Item | Path | Use |
| --- | --- | --- |
| Organizer events routes | `apps/api/src/features/events/routes.ts` | Private list, detail, create and make-current endpoints under `/api/organizer/events`. Mutations validate the outgoing summary in their serializable transaction. |
| Event summaries | `apps/api/src/features/events/service.ts` | `listEvents(db)` and `readEvent(db, eventId)` return organizer summaries. Active criteria and event-specific ranking determine each completed event's winner. |
| Event creation | `apps/api/src/features/events/service.ts#createEvent` | `createEvent(db, actorId, input, initialCriteria?)` takes the caller's serializable transaction and returns the new Setup competition. Bootstrap can provide explicit criteria with a `none` source. |
| Current event switch | `apps/api/src/features/events/service.ts#makeEventCurrent` | Validates the target and the current event's status before changing both flags and auditing in the caller's serializable transaction. |
| Route tests | `apps/api/src/features/events/events.test.ts` | Exercises access, summaries, a tied winner, rubric copy, bootstrap, slug races and event switching. |
