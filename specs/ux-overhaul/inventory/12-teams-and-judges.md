# 12 — Organizer roster

- `features/organizer-setup/setup.tsx` dispatches Teams and Judges and handles team filters and drawer navigation. The team query parameter still supports direct links.
- `roster-team.tsx` is the team details and edit drawer. `roster-team-row.tsx` contains the roster row and ballot progress track.
- `roster-judge.tsx` renders the judge table, account menu, editor and one-time credentials. `roster-overlays.tsx` provides the roster confirmation dialog.
- `roster-import.tsx` handles CSV file selection, drop, preview and import through the existing Setup endpoints.
- The routes use the Teams and Judges skeletons. They also read the current presentation for on-stage and owed cues.
