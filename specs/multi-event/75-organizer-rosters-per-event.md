# Spec 75 — Teams and Judges screens per event, live team changes

**Status:** Done
**Depends on:** Spec 67, Spec 71
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/organizer-setup/route.tsx`, `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/organizer-setup/setup.css`, `../apps/web/src/features/organizer-setup/setup.test.tsx`, `multi-event/inventory/75-organizer-rosters-per-event.md`
**Reuses:** `../design/r3/v3/index.html`, `../apps/web/src/features/organizer-event/event-api.ts` (spec 71), `../apps/web/src/features/organizer-setup/team-registration-fields.tsx`, `../apps/web/src/features/organizer-setup/team-members.tsx`, `../apps/web/src/shared/ui/button.tsx` (spec 70), `DESIGN-SYSTEM.md#team-rows-organizer`, `DESIGN-SYSTEM.md#dialogs`

## Goal

At `/organizer/events/:eventId/teams` and `/judges` the organizer manages that event's roster, and while judging can add, edit, deactivate, re-activate and delete teams — as in the approved Teams (live), Delete blocked and Delete team states.

## Scope

- Routes `/organizer/events/:eventId/teams` and `/judges`; all calls go to `/organizer/setup/:eventId/…`. Legacy `/organizer/teams`, `/organizer/judges` and `/organizer/setup` redirect to the current event's pages.
- **Teams in Setup and Judging**: Add team and edit stay enabled; each row shows the Inactive chip, the ballot count "n/3", Deactivate / Activate, edit and delete. Filter All / Active / Inactive with counts. Import CSV only in Setup. Head copy while judging: "Judging is open. You can still add, edit, deactivate or delete teams. Judges see changes within a few seconds."
- **Delete**: if the row has any submitted ballot, open the "can't be deleted" dialog whose primary action deactivates the team; otherwise the "Delete <team>?" dialog with the danger button. A 409 `TEAM_HAS_SCORES` from the API (a ballot arrived meanwhile) switches to the can't-delete dialog.
- **Judges**: unchanged behaviour on the event's own data; adding is Setup-only with the lock reason.
- **Completed event**: read-only lists, no actions (the shell shows the banner when not current).
- The per-team ballot count comes from the setup view (spec 67 adds it).
- Copying teams between events is not offered (rule 3).

## Explicit non-scope

- The setup API → spec 67. Criteria → spec 73.

## Reuse first

- Keep the team form, member fields, CSV preview and judge cards; change their gates, not their markup.
- `Button` `danger` (spec 70) only in the delete confirmation.

## Steps

1. Re-route and re-point the requests.
2. Replace the Setup-only gates with the rule 7 gates; add the filter, row actions and two dialogs.
3. Update tests; compare at the three viewports.

## Done when

- [x] `npm test -- apps/web/src/features/organizer-setup/setup.test.tsx` passes: while judging, Add team is enabled, Import CSV is hidden, and Deactivate sends `active: false` to `/organizer/setup/<id>/teams/<team>`. [unit]
- [x] The same file: delete on a team with a ballot opens "can't be deleted" whose primary deactivates; delete on a team with none confirms and sends DELETE; a 409 `TEAM_HAS_SCORES` response opens the can't-delete dialog. [unit]
- [x] The same file: the Inactive filter lists only inactive teams; a completed event renders no action buttons; `/organizer/teams` redirects to the current event's Teams page. [unit]
- [x] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-05** — Started in W4 after the W3 gate.
- **2026-12-05** — The roster focused suite passed 20 tests. Playwright compared Teams live, scored and unscored delete dialogs, and Judges at 1440 × 900, 1024 × 768 and 390 × 844. No page, row, card or dialog overflowed. Cancel focused first and Escape closed the dialogs. The browser also verified legacy redirects, the Inactive filter, event-scoped profile links, Setup CSV import access and read-only archives. Live CSV import stays hidden by rule, judge IDs stay masked, and judges’ individual ballot counts are unavailable in the setup payload. The demo shows 19 active and 1 inactive team. Mobile uses 48 px controls and stacked cards. Captures are in `output/multi-event/75-*.png`.

- **2026-12-05** — The W4 gate passed with 332 unit tests in 42 files against the disposable test database, plus typecheck, lint and build.
