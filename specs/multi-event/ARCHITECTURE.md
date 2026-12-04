# Architecture — many events

The base architecture is unchanged: [`../ARCHITECTURE.md`](../ARCHITECTURE.md) and [`../ui-redesign/ARCHITECTURE.md`](../ui-redesign/ARCHITECTURE.md). This file records only what this set adds or changes.

## Data model (spec 60)

- `Competition` gains a **current** flag. At most one row is current; the database enforces it with a partial unique index. The migration marks the newest non-demo competition current, so the live RIXON 26 stays the current event and keeps every row it has.
- `Criterion` gains a **highest score** (`maxPoints`), a whole number from 2 to 10, default 5, enforced by a check constraint. Existing criteria become 5.
- Nothing is deleted or renamed. `slug` stays unique and is still generated for new events (from the name, de-duplicated), but nothing resolves events by slug any more after spec 69.

## Invariants

1. Exactly one current event once any event exists; zero only when the table is empty.
2. Judges read and write only the current event. A judge assigned elsewhere gets 403 `EVENT_NOT_CURRENT`, whose message names their event and says it has ended or is not open yet.
3. An organizer reads any event by id; writes are allowed only by the status rules in spec 59.
4. A completed event is read-only everywhere.
5. Scores are always integers from 1 to the criterion's highest score. A judge's maximum is the sum of the active criteria's highest scores; a team's maximum is that times the panel size.
6. A team with a submitted ballot is never deleted.

## Event resolution (spec 63)

`apps/api/src/features/lifecycle/event-scope.ts` is the only place that finds an event:

- **current event** — the row marked current; 404 `COMPETITION_NOT_FOUND` when none.
- **event by id** — any event by UUID; 404 `EVENT_NOT_FOUND` when unknown or malformed.

`currentCompetition(db, slug)` in `lifecycle/service.ts` stays until spec 69 removes it with `COMPETITION_SLUG`.

## API surface

| Path (under `/api`) | Who | Event | Spec |
| --- | --- | --- | --- |
| `/organizer/events` — list, create; `/:eventId` — one summary; `POST /:eventId/current` — make current | Organizer | any | 65 |
| `/organizer/criteria/:eventId` — list, add; `/:eventId/:criterionId` — edit, remove; `PUT /:eventId/order` — reorder | Organizer | any | 66 |
| `/organizer/setup/:eventId/…` — the existing setup sub-routes (branding, teams, CSV, judges) | Organizer | any | 67 |
| `/results/:eventId` | Organizer | any completed | 68 |
| `/organizer/presentation`, `/organizer/presentation/presenter`, `/organizer/presentation/lifecycle` | Organizer | current | 63 (resolution), unchanged paths |
| `/dashboard`, `/teams`, `/ballots/…`, `/standings` | Judge | current | 64 |

Feature routers are plain `express.Router()` mounted at the feature path (`app/host.ts`, no `mergeParams`), so every event id is a path parameter **inside** the feature's own routes, never in its mount path. No change to `host.ts`.

## Web routes

| Path | Screen | Spec |
| --- | --- | --- |
| `/organizer` | Redirects to the current event's control room, or to `/organizer/events` when there is no event | 74 |
| `/organizer/events` | Events list, New event, Make current | 72 |
| `/organizer/events/:eventId` | Control room (a notice instead when the event is not current) | 74 |
| `/organizer/events/:eventId/teams`, `/judges` | Teams and Judges | 75 |
| `/organizer/events/:eventId/criteria` | Criteria | 73 |
| `/organizer/events/:eventId/results` | Results, and the read-only past-event view | 76 |
| `/organizer/teams`, `/organizer/judges`, `/organizer/results` | Redirect to the current event's page | 75, 76 |

Routes stay auto-discovered from `features/*/route.tsx`. No feature edits `app/router.tsx`.

## Organizer event context (spec 71)

`apps/web/src/features/organizer-event/event-api.ts` owns the events query keys and fetchers and a hook that returns the event for the `:eventId` in the URL. `OrganizerShell` takes the event (name, edition, status, current flag) and decides the tabs:

- Not completed, or current: Control room, Teams, Judges, Criteria, Results.
- Completed and not current: no main tabs; the read-only banner ("RIXON 26 · Completed 3 Dec 2026 · Read only", link back to the current event) and in-page tabs Results, Teams, Judges, Criteria.

The event name in the bar is a link to `/organizer/events` with a chevron (the switcher). Judges' bars are unchanged.

## Hot files and who owns them

| File | Owner |
| --- | --- |
| `apps/api/prisma/schema.prisma` | 60 |
| `apps/web/src/shared/ui/shell.tsx` | 70 |
| `apps/api/src/features/lifecycle/service.ts`, `app/config.ts` | 69 |
| `packages/contracts/src/ranking.ts`, `ballot.ts` | 62 |
| `e2e/fixtures.ts` | 79 |

New features add folders (`apps/api/src/features/events`, `…/criteria`, `apps/web/src/features/events`, `…/criteria`, `…/organizer-event`) instead of editing shared files.

## Protected

Existing migrations (never edit, only add), `apps/web/src/shared/styles/tokens.css`, `design/`, `.env*` files except `.env.example` (spec 69), and anything on the live server.
