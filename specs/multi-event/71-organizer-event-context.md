# Spec 71 — Organizer event context

**Status:** Done
**Depends on:** Spec 61, Spec 70
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/organizer-event/event-api.ts`, `../apps/web/src/features/organizer-event/event-api.test.tsx`, `../apps/web/src/features/presentation/organizer-frame.tsx`, `../apps/web/src/features/presentation/organizer-frame.test.tsx`, `multi-event/inventory/71-organizer-event-context.md`
**Reuses:** `../packages/contracts/src/events.ts` (spec 61), `../apps/web/src/shared/ui/shell.tsx` (spec 70), `../apps/web/src/shared/http/client.ts`, `../apps/web/src/shared/http/refresh.ts`, `ARCHITECTURE.md#organizer-event-context-spec-71`

## Goal

Every organizer page knows which event it is showing and renders the right bar for it, from one shared place.

## Scope

- **`organizer-event/event-api.ts`** (new, no `route.tsx` here): query keys and fetchers for the events list (`GET /organizer/events`) and one event (`GET /organizer/events/:eventId`), the mutations for create and make current (`POST` with the CSRF token), a hook that reads `:eventId` from the URL and returns that event's summary plus the current event, and a helper that builds an event's page paths (`/organizer/events/<id>`, `/teams`, `/judges`, `/criteria`, `/results`). Lists refresh with `eventRefresh`.
- **`organizer-frame.tsx`**: `OrganizerShell` takes the event summary (or nothing, for the Events page) and the current event, and passes the shell the tab base path, the switcher link (`/organizer/events`), and read-only mode when the event is completed and not current (banner: name, completed date, link back to the current event's control room). The identity menu detail reads "Admin". Existing page callers keep compiling until specs 72–76 switch to the new props.

## Explicit non-scope

- The Events page itself → spec 72.
- Each page passing its event → specs 73–76.
- The `/organizer` redirect → spec 74.

## Reuse first

- `request`, `jsonRequest`, `ApiError` and `eventRefresh`; TanStack Query as every other page does.
- `WorkspaceShell` props from spec 70; no second shell.

## Steps

1. Write `event-api.ts` with its test (mock `fetch`).
2. Extend `OrganizerShell` and its test.

## Done when

- [x] `npm test -- apps/web/src/features/organizer-event/event-api.test.tsx` passes: the hook returns the event named by the URL and the current event; create and make current send POST with the CSRF header and invalidate the list; the path helper builds all five page paths. [unit]
- [x] `npm test -- apps/web/src/features/presentation/organizer-frame.test.tsx` passes: a judging current event renders five tabs under `/organizer/events/<id>`; a completed non-current event renders the read-only banner with "Back to <current>" and no tabs; the identity reads "Admin". [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Focused event API and organizer frame tests passed (11). The hooks expose event-scoped paths and invalidate the shared event queries on writes. Archived Results, Teams, Judges and Criteria can reuse the same linked navigation.

- **2026-12-04** — The W2 gate passed with 226 unit tests, typecheck, lint and build.

- **2026-12-04** — The shared archive tabs fit and supported keyboard and Back navigation at all three widths in Playwright fixture captures under `output/multi-event/71-context/`. The mobile row uses 48 px touch targets and is taller than the prototype.
