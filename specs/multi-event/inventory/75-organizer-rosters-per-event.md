# Spec 75 inventory

- Teams and Judges use the organizer event context at `/organizer/events/:eventId/teams` and `/judges`. Legacy roster URLs redirect to the current event.
- Roster reads, writes, and CSV preview use `/organizer/setup/:eventId`. Team profile links retain the event ID.
- Team rows show the submitted ballot count and support filtering by activity, editing, activating, deactivating, and deleting. CSV import is available in Setup.
- Deletion confirms unscored teams and offers deactivation for scored teams, including when a ballot arrives during confirmation.
- Judge cards retain masked sign-in IDs and account controls. Setup alone allows assignment changes. Completed event rosters are read-only.
