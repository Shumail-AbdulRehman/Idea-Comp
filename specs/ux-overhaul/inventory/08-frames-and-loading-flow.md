# Persistent frames and page state

- `OrganizerFrame` and `JudgeFrame` are the top-level elements for each role's feature routes. Their children receive the authorized session. Keep the frame type and position the same when registering sibling routes.
- `OrganizerShell` supplies state-specific tabs, event switcher options and lifecycle. Existing nested callers are transparent inside the frame. `MakeCurrentDialog` remains available for the Setup checklist.
- `useOrganizerEvent` exposes `cachedEvent` from the selected summary or list cache while its detail and list requests run separately.
- `judgeTeamsQuery` shares the judge roster cache. `owedJudgeTeams` combines it with the dashboard presenter for the same event.
- `PageState` takes `query`, `page`, `label`, `errorTitle` and a data render function. It reports freshness to the surrounding frame and loads the selected delayed skeleton only for a cold query.
- `usePageFreshness` returns the shell's current live or reconnecting state so a screen can show an elapsed-time note.
