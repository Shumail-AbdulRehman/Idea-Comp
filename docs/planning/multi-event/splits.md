# Multi-event — splits (2026-12-04)

## Chosen

- **API by feature folder**, one owner per file: event lookup (63), judge side (64), events (65, new folder), criteria (66, new folder), setup/roster (67), results (68), slug removal + tools (69).
- **Contracts split by consumer**: events + criteria schemas (61) are new files; scoring maxima (62) change `ranking.ts` / `ballot.ts` additively (optional maximum, `maxPoints` defaulting to 5) so no caller breaks before 64/68 convert it.
- **Web**: shared bar + danger button (70) first, then the organizer event context (71), then one spec per screen (72–76), plus the scorecard (77) and the judge closed screen (78).

## Rejected

- *One "event scoping" spec touching every route* — 12+ files in one Owns line, and it would collide with every feature spec.
- *Changing `currentCompetition(db, slug)` to ignore the slug* — keeps a lying parameter; instead 63 adds `event-scope.ts`, each feature spec switches its own files, and 69 removes the old function once no caller is left. `loadPresentation` keeps `(db, slug)` because its caller (63) and its file (69) have different owners; the slug stays a valid unique key.
- *Event id in the feature mount path* (`/organizer/events/:eventId/setup`) — needs `mergeParams` in `app/host.ts`, a hot file; the id goes inside each feature's own routes instead.
- *A separate archive screen for past events* — the approved design is served by the same pages in read-only mode plus the banner, so no duplicate screens.
- *Making ranking take the maximum instead of the criterion count* — a silent same-type change; an optional extra input is safer.
