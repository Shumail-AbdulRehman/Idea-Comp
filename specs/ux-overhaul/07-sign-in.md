# Spec 07 — Sign-in page

**Status:** Done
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

- [x] `npm test -- apps/web/src/features/session/session.test.tsx` passes: one identifier field labelled "Judge ID or email"; wrong password shows the error next to the form; judge and organizer redirect as before. [unit]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-07** — Sign-in tests 6/6 and whole suite 372/372. Typecheck, lint and build passed. Opened the r5 prototype and gallery from disk. Compared three captures from the app on pitchrank_dev with the approved gallery. System Chrome ran through the installed Playwright package because the CLI daemon requires writable system cache and socket directories.

| Finding | Fix or result |
| --- | --- |
| The sign-in screen used a fixed event name and decorative pitch numbers. | Replaced them with the approved brand panel, display heading and short product explanation. |
| The stage description wrapped later than the approved desktop and tablet screens in the first pass. | Tuned its width to 42ch and captured all three viewports again. |
| The first phone pass left a large visual gap between the stage and form. | Rebalanced the compact stage and vertically centered the heading within it. The phone panel contains the brand and heading. |
| The prototype’s event-status line used demonstration data. | Omitted it because the signed-out API exposes no current event. |
| The prototype used 40px fields and did not show the existing password reveal. | Kept the reveal and verified 44px minimum control dimensions at all three sizes. |
| Slow page data was absent from the sign-in layout. | The form renders directly. Pending sign-in uses its existing inline status and disabled button. |
| Browser behavior and overflow at 1440×900, 1024×768 and 390×844. | Verified no page overflow. On phone, password reveal toggled correctly and a rejected login showed the inline error and returned focus to the identifier. The gallery comparisons are in `output/ux-overhaul/07/`. |
