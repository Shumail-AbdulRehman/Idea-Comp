# 82. Organizer navigation

| Item | Path | Use |
| --- | --- | --- |
| Organizer variant of `WorkspaceShell` | `apps/web/src/shared/ui/shell.tsx`, `shell.css` | Renders the global Events bar, breadcrumb, title, event state, and scoped tabs. The desktop tab row stays below the global bar on scroll. The phone strip reveals the active tab without moving the page. |
| `OrganizerShell` | `apps/web/src/features/presentation/organizer-frame.tsx` | Derives event tabs and states from the event summary. Supplies Make current for non-current Setup events. |
| `MakeCurrentDialog` | `apps/web/src/features/presentation/organizer-frame.tsx` | Uses `useMakeCurrent` and applies the same confirmation and live-judging lock as the Events dialog. Available for reuse by Events in spec 83. |
| Non-current event roots | `apps/web/src/features/presentation/route.tsx` | Redirects Setup events to Teams and completed events to Results using `eventPaths`. |
