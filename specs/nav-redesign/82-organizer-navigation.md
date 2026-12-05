# Spec 82 — Global top bar, event header and event tabs

**Status:** Done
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

- [x] `npm test -- apps/web/src/shared/ui/shell.test.tsx` passes: the organizer bar has one nav link "Events" and no Control room/Teams/Judges/Criteria/Results links; the event header shows "Events / <name>", the status chip and five tabs for the current event. [unit]
- [x] `npm test -- apps/web/src/features/presentation/organizer-frame.test.tsx` passes: a non-current Setup event shows four tabs (no Control room) and a Make current button; a completed non-current event shows "Read only" and no banner; the Events page shows no event header. [unit]
- [x] `grep -rn "PastEventTabs\|pr-shell-readonly" apps/web/src` prints nothing. [static]
- [x] `npm test` (whole unit suite) runs; failures only in test files owned by specs 83 and 84 (they update them in W2, where the whole-suite gate applies); count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Implemented the approved global Events bar, event breadcrumb and header, event tabs, the guarded Make current dialog, and both non-current root redirects. The two focused suites passed 14 tests. Typecheck, lint, build and the removed-symbol search passed. Chrome verified both redirects, the locked dialog and focus restoration, sticky desktop tabs, and mobile tab scrolling.
- **2026-12-05** — Reviewed 18 Chrome captures in `output/nav-redesign/82/` across the six organizer pages at 1440×900, 1024×768 and 390×844. All six fit the mobile viewport. Reduced the mobile tab padding to give more visibility to the next destination while retaining 48 px targets. Judges page copy, small team-name links and the remaining page-content findings belong to specs 83 and 84.
- **2026-12-05** — Blocked at the Wave 1 unit gate. With `pitchrank_test`, the full suite ran 329 tests: 323 passed, six failed, and two router errors came from the test routes missing redirect destinations. `events.test.tsx` (spec 83) still expects the old event switcher. `results.test.tsx` (spec 84) still expects status and branding in the top bar and the archived-page banner and tabs. `presentation.test.tsx` (spec 84) still expects notices at the two non-current event roots and registers neither redirect destination. The inherited agent guide requires stopping if an edit outside this spec's ownership is needed. Wave 1 cannot pass until those assertions are aligned with spec 81.
- **2026-12-05** — Resumed under the revised Wave 1 gate in `CODEX-RUN.md`. Both focused files passed (14 tests). The full suite reproduced 323 passes and the same six failures in the three files owned by specs 83 and 84, including the two router errors in the presentation test fixture. Typecheck, lint, build and the removed-symbol search passed. Wave 1 is Done under the resume rule.
