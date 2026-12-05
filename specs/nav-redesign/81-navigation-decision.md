# Spec 81 — Organizer navigation decision

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** `../docs/planning/nav-redesign/brief.md`, `../multi-event/59-multi-event-decisions.md`

## Goal

Record the approved organizer navigation so the screens show plainly that Control room, Teams, Judges, Criteria and Results belong to one event.

## Scope

Approved by the user on 2026-12-05 (the "Events on top, event tabs below" preview in the brief):

1. **Global top bar** (organizer): brand, one nav item **Events**, then the account menu on the right. Nothing event-specific lives in it. The brand links to Events. Judges' bar does not change.
2. **Event header** under the bar on every page of one event: a breadcrumb "Events / <event>", the event name in display type with its edition, the status chip (Setup / Judging open / Judging closed) and, for the current event, a "Current event" marker. A Setup event that is not current shows a **Make current** button (same rule and dialog as the Events page).
3. **Event tabs** in the header: Control room, Teams, Judges, Criteria, Results.
   - Control room appears only for the **current** event. Another event's root URL opens its Teams page (Setup) or Results page (Completed).
   - A completed event that is not current shows a "Read only" chip in the header instead of the old yellow banner; its tabs are Teams, Judges, Criteria, Results. The in-page "Results · Teams · Judges · Criteria" segmented tabs go away.
4. **Judges are per event** and the page says so: the Judges page head reads "Judges for <event>" with the line "Each event has its own judges. Judge IDs from other events don't work here."
5. **Events page**: the top bar's Events item is active; no event header.
6. **Phones**: the top bar keeps brand, Events and the account; the event header stacks; the event tabs scroll sideways without wrapping.
7. Product rules stay as in [spec 59](../multi-event/59-multi-event-decisions.md).

## Explicit non-scope

- Building it → spec 82 (navigation), spec 83 (screens).

## Steps

1. Keep this file as the reference.

## Done when

- [x] The seven rules match the brief and the user's choice. [static]

## Log

- **2026-12-05** — Recorded from the user's choice. No new tokens: the header reuses the r2/r3 design system.
