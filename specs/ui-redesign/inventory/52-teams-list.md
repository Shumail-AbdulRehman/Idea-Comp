# Spec 52 inventory

| Thing | Path | Notes |
| --- | --- | --- |
| Judge Teams directory | `apps/web/src/features/teams/teams.tsx` | Uses the existing refreshing roster and dashboard queries for ballot and stage status. Reuses Badge, Button, Panel and Segmented. |
| Filter links | `apps/web/src/features/teams/route.tsx` | `/judge/teams` accepts `?filter=all`, `?filter=scored` and `?filter=to-score`. `/judge/evaluations` redirects to the Scored filter. |
| Roster layout | `apps/web/src/features/teams/teams.css` | One ordered list with stacked status on phones and right-aligned row actions. |
