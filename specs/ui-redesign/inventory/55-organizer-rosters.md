# Organizer rosters

| Component | Path | Reuse |
| --- | --- | --- |
| Organizer roster | `apps/web/src/features/organizer-setup/setup.tsx` | Teams table with a responsive row layout, name/entry/track search, review filtering, and team profile links. Judges use a responsive three-seat grid. |
| Roster dialogs | `apps/web/src/features/organizer-setup/setup.tsx` | Native form and confirmation dialogs for team registration, CSV preview/import, judge assignments, password resets, and access changes. Structural operations show the lock reason. |
| Registration field feedback | `apps/web/src/features/organizer-setup/team-registration-fields.tsx` | Label, hint, lock reason, and inline error with an alert icon. Shared by team registration, member rows, and judge forms. |
| Judge ID | `apps/web/src/features/organizer-setup/setup.tsx` | The card displays a masked ID. Its copy control copies the complete ID and provides a selectable fallback when clipboard access fails. |
