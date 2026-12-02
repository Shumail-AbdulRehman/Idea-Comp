# Spec 56 inventory

| Thing | Path | Notes |
| --- | --- | --- |
| Organizer Results query and route | `apps/web/src/features/results/route.tsx` | Registers `/organizer/results` inside the authenticated organizer frame. Shares the presentation query key for event branding and lifecycle status. |
| Results screen | `apps/web/src/features/results/results.tsx` | Waiting state with a control room link, podium, ranked standings, and export and print actions. |
| Responsive and print layout | `apps/web/src/features/results/results.css` | Stacks podium cards on phones, contains table scrolling, and prints standings with event branding and without workspace controls. |
| CSV export | `apps/web/src/features/results/results-csv.ts` | Uses panel order for judge scores, quotes text fields, protects spreadsheet formulas, and builds the event filename. |
