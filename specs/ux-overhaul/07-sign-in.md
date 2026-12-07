# Spec 07 — Sign-in page

**Status:** Not started
**Depends on:** Spec 01
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/features/session/sign-in.tsx`, `../apps/web/src/features/session/session.css`, `../apps/web/src/features/session/session.test.tsx`, `ux-overhaul/inventory/07-sign-in.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#type`, `../apps/web/src/features/session/session-api.ts`

## Goal

Sign-in matches the approved screen: dark stage panel with the brand line on the left, form on the right; one field accepts a judge sign-in ID or an organizer email.

## Scope

- Layout from `#/signin` in the prototype: left panel (logo, display heading "Every pitch, scored fairly.", one line, current-event line if the API already exposes it on this page, otherwise omit), right form (heading, one help line, "Judge ID or email", password with the existing show/hide toggle, Sign in, "Lost your password? Ask the organizer to reset it."). Phone: panel shrinks to the brand and heading.
- Keep today's behaviour exactly: validation, error message placement, redirects by role, pending state.
- `event-closed.tsx` keeps working with the shared stylesheet (only sign-in rules change).

## Explicit non-scope

- Frames and the signed-in shell → spec 08.

## Reuse first

- `Button`, existing session API calls; no new endpoints.

## Steps

1. Rebuild the layout; keep the form logic.
2. Update tests; Run the visual check in AGENT-GUIDE rule 7 against the matching screens in `design/r5/gallery.html` and put the findings table in your Log.

## Done when

- [ ] `npm test -- apps/web/src/features/session/session.test.tsx` passes: one identifier field labelled "Judge ID or email"; wrong password shows the error next to the form; judge and organizer redirect as before. [unit]
- [ ] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
