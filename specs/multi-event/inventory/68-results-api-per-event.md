# Spec 68 inventory — Results API per event

| Item | Path | Use |
| --- | --- | --- |
| Organizer results endpoint | `apps/api/src/features/results/routes.ts` | `GET /api/results/:eventId` reads current or past completed events by ID. The response uses the existing `resultsSchema` and `Cache-Control: no-store`. |
| Per-event rubric maximum | `apps/api/src/features/results/routes.ts` | Sums active criterion maxima and passes the sum and active criterion count to `rankResults`. |
| Results route tests | `apps/api/src/features/results/results.test.ts` | Mocked storage covers completed event isolation, mixed criterion maxima, authorization, lifecycle errors, and retirement of the route without an event ID. |
