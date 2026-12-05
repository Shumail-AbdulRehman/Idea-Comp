# 84. Event pages

| Item | Path | Use |
| --- | --- | --- |
| Control room title and ballot key | `apps/web/src/features/presentation/presentation.tsx`, `presentation.css` | Visible page title, status key and responsive seat labels. Disabled stage controls have nearby explanations. |
| Roster empty states | `apps/web/src/features/organizer-setup/setup.tsx`, `setup.css` | Empty Teams and Judges panels offer one add action. Three seat markers remain visible. Add dialogs retain their state and return focus when the action moves from the empty panel to the heading. |
| Results views | `apps/web/src/features/results/results.tsx`, `results.css` | The waiting view uses the current-event context. Final Results uses the shell tabs and has a compact phone podium, accessible standings cards, CSV export and event-specific print output. |
