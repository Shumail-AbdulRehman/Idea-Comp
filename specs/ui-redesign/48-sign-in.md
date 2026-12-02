# Spec 48 — Sign-in screen

**Status:** Done
**Depends on:** Spec 44
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/session/sign-in.tsx`, `../apps/web/src/features/session/session.css`, `../apps/web/src/features/session/session.test.tsx`, `ui-redesign/inventory/48-sign-in.md`
**Reuses:** `../apps/web/src/features/session/session-api.ts`, `../apps/web/src/shared/ui/button.tsx`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#components`

## Goal

Rebuild sign-in as the approved split screen. The error state tells a judge exactly what an ID looks like.

## Scope

- **Left ink panel**: the brand, the event name in 64 px display type with the edition below it, and a decorative pitch strip along the bottom. The strip is hidden from assistive technology. Under 900 px the panel shrinks to a header band.
- **Right form**: the title "Sign in", one line saying judges use the ID from the organizer and organizers use their email, a "Judge ID or email" field, a password field with a show or hide toggle, the primary "Sign in" button, and the line "Lost your ID? Ask the organizer at the front desk."
- **Error**: wash the field, and put one message under the form: "That ID and password don't match. A judge ID is PR- followed by 12 letters and numbers." Use `role="alert"` and keep focus in the form.
- **Pending**: the button stays labelled and is disabled.
- Keep the current sign-in request and the role-based redirect.

## Explicit non-scope

- The shells → spec 47.

## Reuse first

- Use the existing form handling and `session-api.ts` calls.

## Steps

1. Rebuild the layout and states.
2. Update the tests.

## Done when

- [x] `npm test -- apps/web/src/features/session/session.test.tsx` passes. It checks the error message text and role, the password toggle, the disabled pending button, and the redirect per role. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log


- **2026-12-02** — Six focused tests passed. Default and real wrong-password states were captured at all three sizes without overflow. The form uses a 64 px event title, a stable phone header, and visible focus on the invalid identifier. W3 gate: 151 unit tests passed, 0 skipped, 0 failures. Typecheck, lint and build passed.
