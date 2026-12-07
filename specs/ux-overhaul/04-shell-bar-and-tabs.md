# Spec 04 — One bar, event switcher and tab row

**Status:** Not started
**Depends on:** Spec 03
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/shell.tsx`, `../apps/web/src/shared/ui/shell.css`, `../apps/web/src/shared/ui/shell.test.tsx`, `ux-overhaul/inventory/04-shell-bar-and-tabs.md`
**Reuses:** `DESIGN-SYSTEM.md#top-bar-and-tabs`, `../design/r5/v3/index.html`, `../apps/web/src/shared/ui/menu.tsx`, `../apps/web/src/shared/ui/badge.tsx`

## Goal

The shared shell draws decision 5: one sticky bar (logo · event switcher · account) and one tab row (tabs with counts, lifecycle track, freshness mark), for organizer and judge. It is presentational: frames (spec 08) feed it data.

## Scope

- Replace `WorkspaceShell`'s current layout (bar + event header block + tabs) with: **bar** (brand mark with the red third bar, divider, switcher slot, account menu) and **tab row** (tabs, optional lifecycle, optional freshness) inside `--page-max`.
- **Event switcher** props: current label, context word, live flag, list of events (name, edition, stage, current, href), and an "All events" href. Opens with the spec 03 `Menu`. A non-interactive variant for judges.
- **Tabs:** label, href, optional count, optional live dot; active = `aria-current="page"` with the underline. Horizontal scroll without a scrollbar on phones.
- **Lifecycle track:** Setup → Judging → Closed with done/now states; hidden ≤1120px; labelled for screen readers ("Event stage: Judging").
- **Freshness:** `live` → "Live · updated just now"; `reconnecting` with seconds → "Reconnecting · last update N s ago" (amber); absent → nothing. Hidden ≤640px.
- **Account menu:** name + role, Sign out (keeps today's pending/error handling).
- Phone rules from DESIGN-SYSTEM Responsive. Keep the skip link and the `main` landmark with `tabindex=-1`.

## Explicit non-scope

- Which tabs an event shows and where the data comes from → spec 08. Page content → specs 09–19.

## Reuse first

- `Menu` (spec 03) for switcher and account; `Badge` for stage badges; keep `AccountMenu`'s sign-out behaviour.

## Steps

1. Rebuild the shell markup and CSS; keep exports used elsewhere (`WorkspaceShell`, `AccountMenu`, `Shell`) with updated props.
2. Tests by role and text.
3. Run the visual check in AGENT-GUIDE rule 7 against the matching screens in `design/r5/gallery.html` and put the findings table in your Log. (Use a small story route or the test render; full pages arrive in 08.)

## Done when

- [ ] `npm test -- apps/web/src/shared/ui/shell.test.tsx` passes: the switcher lists events and "All events"; the active tab has `aria-current`; counts render; lifecycle labels the current stage; freshness shows both states; no breadcrumb or second title renders. [unit]
- [ ] `npm test -- --maxWorkers=2` passes with 0 failures (update callers' tests only if this spec's prop changes break them — list them in the Log); count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass. [static]
- [ ] `npm run build` passes. [static]
