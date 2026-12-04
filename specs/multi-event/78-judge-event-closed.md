# Spec 78 — Judge screen for an event that is not current

**Status:** Not started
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

- [ ] `npm test -- apps/web/src/features/session/event-closed.test.tsx` passes: an `EVENT_NOT_CURRENT` "RIXON 26 has ended…" error shows "This event has ended" and the message; a "hasn't opened yet" message shows that headline; "Back to sign in" calls logout. [unit]
- [ ] The same file: a 403 `NOT_ASSIGNED` still shows "Competition unavailable". [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
