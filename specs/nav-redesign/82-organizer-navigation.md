# Spec 82 — Global top bar, event header and event tabs

**Status:** Not started
**Depends on:** Spec 81
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/shell.tsx`, `../apps/web/src/shared/ui/shell.css`, `../apps/web/src/shared/ui/shell.test.tsx`, `../apps/web/src/features/presentation/organizer-frame.tsx`, `../apps/web/src/features/presentation/organizer-frame.test.tsx`, `../apps/web/src/features/presentation/route.tsx`, `../apps/web/src/features/results/route.tsx`, `../apps/web/src/features/organizer-setup/route.tsx`, `../apps/web/src/features/criteria/route.tsx`, `../apps/web/src/features/events/route.tsx`, `nav-redesign/inventory/82-organizer-navigation.md`
**Reuses:** `../apps/web/src/features/organizer-event/event-api.ts`, `../apps/web/src/shared/ui/badge.tsx`, `DESIGN-SYSTEM.md#event-header`

## Goal

Build rules 1, 2, 3, 5 and 6 of spec 81 in the shared shell and wire every organizer page to it.

## Scope

- **`shell.tsx` / `shell.css`**: the organizer variant of `WorkspaceShell` renders the global bar (brand → `/organizer/events`, an "Events" link marked current on the Events page and on every event page's breadcrumb root, account menu) and, when an event is given, the event header with breadcrumb, name, edition, status chip, current marker or "Read only" chip, an optional header action slot, and the event tabs. Remove the yellow read-only banner and the event-name switcher. Judge variant unchanged.
- **`organizer-frame.tsx`**: `OrganizerShell` decides the tabs (Control room only for the current event; no Control room for a completed non-current event), the read-only chip, and passes a Make current action for a non-current Setup event (reuse the Events page's make-current mutation and dialog rule from `event-api.ts`). Remove `PastEventTabs` and the legacy `state`/`status` prop path once no page uses them.
- **Route wiring** (only the `route.tsx` files listed): stop rendering `PastEventTabs`; `/organizer/events/:eventId` for a non-current event redirects to its Teams (Setup) or Results (Completed); the Events page passes no event.
- Sticky behaviour: the global bar stays sticky; the event header scrolls away but its tab row stays sticky under the bar on desktop.

## Explicit non-scope

- Page contents, copy and polish → spec 83.
- Browser tests → spec 84.

## Reuse first

- Existing `Badge`, `Button`, `AccountMenu`, native `<dialog>` pattern from the Events page; tokens only (see the DESIGN-SYSTEM anchor).

## Steps

1. Rework the shell and its tests.
2. Rework `OrganizerShell` and its tests; then the five route files.
3. Screenshot every organizer page at 1440×900, 1024×768 and 390×844 under `output/nav-redesign/82/`.

## Done when

- [ ] `npm test -- apps/web/src/shared/ui/shell.test.tsx` passes: the organizer bar has one nav link "Events" and no Control room/Teams/Judges/Criteria/Results links; the event header shows "Events / <name>", the status chip and five tabs for the current event. [unit]
- [ ] `npm test -- apps/web/src/features/presentation/organizer-frame.test.tsx` passes: a non-current Setup event shows four tabs (no Control room) and a Make current button; a completed non-current event shows "Read only" and no banner; the Events page shows no event header. [unit]
- [ ] `grep -rn "PastEventTabs\|pr-shell-readonly" apps/web/src` prints nothing. [static]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]
