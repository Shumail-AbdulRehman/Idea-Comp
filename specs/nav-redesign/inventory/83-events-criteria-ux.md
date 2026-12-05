# 83. Events and Criteria

| Item | Path | Use |
| --- | --- | --- |
| Events page | `apps/web/src/features/events/events.tsx`, `events.css` | Shows the current event and judging state ahead of the archive and Setup rows. Each row links to the event root using `eventPaths`, and Setup events use the shared `MakeCurrentDialog`. |
| New event dialog | `apps/web/src/features/events/events.tsx#NewEvent` | Opens from the Events header or the first-event panel. Stays mounted during its create mutation so the first-event list refresh can complete before navigation to Criteria. |
| Criteria workspace | `apps/web/src/features/criteria/criteria.tsx`, `criteria.css` | Presents scorecard totals and a mode-specific list, with an inline editor in Setup or Judging and a single Add criterion action for an empty scorecard. |
| Focused coverage | `apps/web/src/features/events/events.test.tsx`, `apps/web/src/features/criteria/criteria.test.tsx` | Covers linked event roots, the current-event lock, first-event creation, the empty scorecard, and existing Criteria edit, order and removal modes. |
