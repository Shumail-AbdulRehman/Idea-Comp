# Spec 61 inventory — Event and criteria contracts

| Export | Import path | Use |
| --- | --- | --- |
| `eventSummarySchema`, `EventSummary` | `@pitchrank/contracts/events` | Event identity, edition, status, `isCurrent`, timestamps, counts and completed-event winner. The optional `highestCriterionPoints` gives the largest active criterion maximum, or `null` when there are no active criteria. |
| `eventsListSchema`, `EventsList` | `@pitchrank/contracts/events` | Array of summaries, current event first and remaining events ordered by descending `createdAt`. Null creation dates sort last. |
| `createEventInput`, `CreateEventInput` | `@pitchrank/contracts/events` | Trimmed name and optional edition. Send `criteriaSource` with `type: 'none'` or `type: 'copy'` and `eventId`. |
| `criterionSchema`, `Criterion`, `criterionMaxPointsSchema`, `MIN_CRITERION_MAX_POINTS`, `MAX_CRITERION_MAX_POINTS` | `@pitchrank/contracts/criteria` | Criterion record and integer bounds for `maxPoints`. |
| `addCriterionInput`, `editCriterionInput`, `reorderCriteriaInput` and their inferred types | `@pitchrank/contracts/criteria` | Strict criterion write bodies. Send `description: null` to clear wording and `criterionIds` for an ordered list of IDs. |
| `criteriaViewSchema`, `CriteriaView`, `criteriaEditMode`, `CriteriaEditMode` | `@pitchrank/contracts/criteria` | Event status, ordered criteria, `maximumPerJudge` and the `editable` mode. |
