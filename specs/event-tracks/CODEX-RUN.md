# Codex run brief: event tracks

User request (2026-12-08): "when an admin wants to create a new event he should be able to choose tracks so teams in that event can have only those tracks." The user approved these four rules and asked for it fast:

1. **Editing later:** the admin can add or rename an event's tracks after creating it. A track can be deleted only if no team uses it (clear reason shown, like other disabled actions).
2. **Tracks are optional:** an event with no tracks works like today, and the team track field is hidden.
3. **Existing events:** a migration fills each event's track list from the distinct, trimmed track values its teams already have (`Team.registration->>'track'`), so old data (RIXON 26) stays unchanged.
4. **CSV/workbook import:** a team whose track isn't in the event's list is flagged in the import preview and not imported (only when the event has tracks).

Today the track is free text inside `Team.registration` JSON (`packages/contracts/src/registration.ts`, `track: z.string()...`).

## Work

- **Data:** store the track list on the event (`Competition`), ordered, unique case-insensitively, trimmed, 1–160 chars each, at most 30. Prisma migration with the backfill in rule 3. Renaming a track updates the teams that use it in the same transaction.
- **Contracts + API:** create-event input takes optional tracks; event summary/settings return them; endpoints (or the existing event settings route) to add, rename, reorder and delete tracks with the rule-1 guard. Team create/edit rejects a track not in the list when the event has tracks (400 with a clear message); event with no tracks keeps today's behaviour. Import preview flags unknown tracks (rule 4).
- **Web (keep the r5 design and existing components; no new visual style):**
  - New event dialog (`features/events`): a tracks input (add chips/rows, remove), optional.
  - Event tracks editing: put it on the **Teams** page as a small "Tracks" panel or a "Manage tracks" dialog opened from the Teams page head (organizer only; read-only when the event is Completed). Rename inline, delete disabled with reason when used.
  - Team form (`organizer-setup/team-registration-fields.tsx`): track becomes a select of the event's tracks; hidden when the event has none.
  - Setup checklist and judge screens unchanged except they show the chosen track as today.
- **Tests:** unit tests for contracts, API rules (create with tracks, reject unknown track, rename cascades, delete guard, no-tracks event unchanged, import flagging) and the UI pieces. Add one flow to `e2e/` (create event with tracks → add team choosing a track → rename track → team shows new name). Update existing tests that break.

## Rules

- gpt-6.2-sol; work directly, no sub-agents; `npm test -- --maxWorkers=2` with `PITCHRANK_TEST_DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_test`; e2e with `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome PITCHRANK_E2E_DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_e2e npm run test:e2e`. Finish with typecheck, lint, build, unit and e2e all passing.
- Only the local databases on 127.0.0.1:55433. Never touch `.env*` or the live server. Do not use git.
- Don't stop to ask. When done, write `docs/planning/event-tracks/codex-run-report.md` (what changed, migration name, test counts) and mark status at the top of this file.

## Split into sessions (2026-12-08, user asked for parallel fast sessions)

A first session drafted files across all layers, then was stopped. Its edits are in the working tree: build on them, don't start over.

- **Session A — server** owns `packages/contracts/**`, `apps/api/**` (schema, migration `20261208000000_event_tracks`, routes, services, import). Run only contracts and api tests: `npm test -- --maxWorkers=2 packages apps/api`.
- **Session B — web** owns `apps/web/**`. Read contracts but don't edit them; if you need a contract change, write it in `docs/planning/event-tracks/web-needs.md` and code against what exists. Run only web tests: `npm test -- --maxWorkers=1 apps/web`.
- **Session C — finish** (starts after A and B): owns `e2e/**` and the report; adds the e2e flow, runs the whole unit suite, typecheck, lint, build and the e2e suite, fixes what breaks in any layer, writes the report.

A and B run at the same time: never run `npm run build`, the full suite or e2e in A or B.

## Session C review checklist (prove each in the report)

1. Event with **no tracks**: team create/edit/import behave exactly as before (free text allowed, field hidden in the form).
2. Event with tracks: unknown track rejected by API (400) and flagged in import preview; never silently saved.
3. Rename updates every team using that track in one transaction; delete refused (with reason) while a team uses it.
4. Migration backfill: on a copy of `pitchrank_dev`, every team's track is in its event's list and no team's `registration` changed (compare before/after).
5. Completed event: tracks read-only in UI and API.
6. Nothing else changed: results, ballots, scoring, judges untouched (`git diff --stat` limited to tracks work).
