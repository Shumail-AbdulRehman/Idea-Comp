# Spec 78 — Judge screen for an event that is not current

**Status:** Done
**Depends on:** Spec 63
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/session/judge-frame.tsx`, `../apps/web/src/features/session/event-closed.tsx`, `../apps/web/src/features/session/event-closed.test.tsx`, `../apps/web/src/features/session/session.css`, `multi-event/inventory/78-judge-event-closed.md`
**Reuses:** `../design/r3/v3/index.html`, `../apps/web/src/features/session/sign-in.tsx`, `../apps/web/src/shared/http/client.ts`, `DESIGN-SYSTEM.md#judge-event-ended`

## Goal

A judge whose event is no longer (or not yet) current sees a clear, calm screen instead of an error — the approved "Judge: event ended" state.

## Scope

- **`judge-frame.tsx`**: when the dashboard request fails with 403 `EVENT_NOT_CURRENT`, render the new screen instead of "Competition unavailable". Other errors keep `ReadingState`.
- **`event-closed.tsx`** (new): the sign-in split layout. The headline is "This event has ended" when the API message says "has ended", otherwise "This event hasn't opened yet". The body is the API message plus "For a new event, the organizer gives you a new judge ID." A secondary "Back to sign in" signs the judge out and returns to `/sign-in`.
- Style additions in `session.css` only, with tokens from DESIGN-SYSTEM.md.

## Explicit non-scope

- The API refusal → spec 63.
- Organizer screens → specs 72–76.

## Reuse first

- The sign-in layout classes in `session.css` and `sign-in.tsx`; the existing logout call in `session-api.ts`.

## Steps

1. Add the screen and the branch in the judge frame.
2. Test it; compare with the design at 1440 and 390.

## Done when

- [x] `npm test -- apps/web/src/features/session/event-closed.test.tsx` passes: an `EVENT_NOT_CURRENT` "RIXON 26 has ended…" error shows "This event has ended" and the message; a "hasn't opened yet" message shows that headline; "Back to sign in" calls logout. [unit]
- [x] The same file: a 403 `NOT_ASSIGNED` still shows "Competition unavailable". [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Resumed W3 implementation.
- **2026-12-05** — Focused judge closure and sign-in suites passed 12 tests across 2 files (6 each). The test covers the real `/judge` desk, which shares the dashboard error state with JudgeFrame, plus the closed/unopened states, logout and the unrelated 403 fallback. Authenticated Playwright verified both states at 1440 × 900, 1024 × 768 and 390 × 844 with keyboard access to sign-in and no page overflow. The API supplies the event name and status message. The edition and completion date in the reference are unavailable to this screen. Captures are in `output/multi-event/78-judge-event-closed/`.

- **2026-12-05** — The W3 gate passed with 317 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
