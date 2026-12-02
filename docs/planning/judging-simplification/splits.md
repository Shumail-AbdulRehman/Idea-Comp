# Judging revision work split

| Change | Boundary |
| --- | --- |
| Refined workflow policy | 26 |
| Same-origin HTTP transport | 27 |
| Browser background refresh | 28 |
| Email and judge ID sign-in, legacy ID backfill and demo retirement | 29 |
| Organizer roster changes and access toggles | 30 |
| Final-only evaluation submission | 31 |
| Structured members, CSV and role-scoped profile views | 32 |
| Browser acceptance | 33 |
| Release checks, visual QA and handoff | 34 |

Transport removal and browser refresh have separate scopes. This lets the browser change reuse the established HTTP helper. Judge credentials have a separate boundary from roster setup because sign-in also covers organizer accounts and upgraded judge records. Group the two profile presentations under one boundary because the browser summary shares the same structure and both authorization paths consume the same member data.
