# Spec 69 inventory — Event configuration and import

| Item | Path | Use |
| --- | --- | --- |
| Presentation read | `apps/api/src/features/lifecycle/service.ts#loadPresentation` | Reads teams, judges and ballot progress for the event resolved by the lifecycle route. |
| Bootstrap | `apps/api/src/features/configuration/bootstrap.ts` | Creates the organizer and uses the Events service to seed the official RIXON 26 rubric when the database has no events. |
| Workbook import | `scripts/import-rixon-workbook.py`, `apps/api/src/features/configuration/workbook-import.ts` | Previews roster data without storage and applies to a Setup event selected by ID with `--event <id> --apply`. |
