# Spec 74 — Control room on the event's own page

**Status:** Done
**Depends on:** Spec 71
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/presentation/route.tsx`, `../apps/web/src/features/presentation/presentation.tsx`, `../apps/web/src/features/presentation/presentation.test.tsx`, `multi-event/inventory/74-control-room-current-event.md`
**Reuses:** `../apps/web/src/features/organizer-event/event-api.ts` (spec 71), `../apps/web/src/features/presentation/organizer-frame.tsx` (spec 71), `../apps/web/src/features/presentation/presentation.css`

## Goal

The control room lives at `/organizer/events/:eventId`. It runs the current event exactly as today, and explains itself for any other event. `/organizer` sends the organizer to the right place.

## Scope

- **`/organizer`**: redirect to the current event's control room, or to `/organizer/events` when no event exists.
- **`/organizer/events/:eventId`** for the current event: today's control room (stage, judges, ballot matrix, start / close / reopen), using `/organizer/presentation`, inside `OrganizerShell` with the event from spec 71.
- For an event that is **not current**: no presentation calls. A panel says "<event> is not the current event." In Setup it adds "Make it current from Events to start judging." with a link to Events; when completed it links to its Results.
- The control room copy for a blocked start uses the API's message; the start dialog no longer mentions the RIXON 26 rubric.
- Team counts and the ballot matrix keep showing active teams only, so live team changes (spec 67) appear within one refresh.

## Explicit non-scope

- Teams and Judges pages → spec 75. Results → spec 76.
- Event switching UI → specs 70 and 72.

## Reuse first

- Keep `presentation.tsx`'s components; change only the page wiring, the non-current panel and the start copy.

## Steps

1. Move the route and add the redirect and the non-current panel.
2. Update tests; compare at the three viewports.

## Done when

- [x] `npm test -- apps/web/src/features/presentation/presentation.test.tsx` passes: `/organizer` redirects to `/organizer/events/<current id>`, and to `/organizer/events` when the list is empty. [unit]
- [x] The same file: the current event renders the stage and the "Close judging" panel; a Setup event that is not current renders the not-current panel with a link to Events and makes no `/organizer/presentation` request. [unit]
- [x] `grep -n "RIXON 26 rubric\|official RIXON" apps/web/src/features/presentation/presentation.tsx` prints nothing. [static]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-04** — Started in W3.
- **2026-12-05** — The control room focused suite passed 11 tests and the frontend rubric-copy scan found no matches. Playwright confirmed the three required layouts and zero page overflow. The non-current Setup page made zero presentation requests. At 390 px the matrix scrolls inside its panel and the shared switcher and account label truncate sooner than the reference. The app shows its active-team ballot denominator and keeps the total visible on phones. Captures are in `output/multi-event/74-control-room/`.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
