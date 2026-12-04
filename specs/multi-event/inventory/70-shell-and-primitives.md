# Spec 70 inventory

| Piece | Path | Reuse |
| --- | --- | --- |
| Event-scoped organizer shell | `apps/web/src/shared/ui/shell.tsx`, `shell.css` | `WorkspaceShell` uses `basePath` for all five event tabs. `eventSwitcherPath` links the name and supplied edition to Events. `hideTabs` supports the Events index. |
| Past-event notice | `apps/web/src/shared/ui/shell.tsx`, `shell.css` | Pass `readOnly={{ completedDate, currentEvent: { name, path } }}` to hide the main tabs and show the sticky archive note and return link. The caller supplies the display date and current event. |
| Destructive confirmation | `apps/web/src/shared/ui/button.tsx`, `ui.css` | `Button variant="danger"` uses the approved destructive fill and supports the normal button sizes and disabled behavior. Use it for the final Delete team action. |

The legacy `/organizer` links and Setup label are preserved for callers awaiting the event context in spec 71. Judge destinations and status labels are preserved. Every shell now displays the edition it receives.
