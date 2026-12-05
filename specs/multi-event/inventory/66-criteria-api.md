# Spec 66 inventory — Criteria API

| Item | Path | Use |
| --- | --- | --- |
| Organizer criteria router | `apps/api/src/features/criteria/routes.ts` | Registers `/api/organizer/criteria/:eventId` and returns the selected event’s `CriteriaView` for reads and successful writes. |
| Criteria writes | `POST /:eventId`, `PATCH /:eventId/:criterionId`, `PUT /:eventId/order`, `DELETE /:eventId/:criterionId` | Uses the spec 61 input contracts and records audit entries in the write transaction. Setup allows structural edits, judging allows wording edits, and completed events are read-only. |
| Criteria route tests | `apps/api/src/features/criteria/criteria.test.ts` | Exercises the mounted feature with a mock transaction client, including collision-free reordering with inactive rows, event isolation, totals, edit modes, authorization and audit operations. |
