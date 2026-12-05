# Design system — organizer navigation redesign

Source: the user-approved layout in [`../../docs/planning/nav-redesign/brief.md`](../../docs/planning/nav-redesign/brief.md) (2026-12-05), built from the closed token lists in [`../multi-event/DESIGN-SYSTEM.md`](../multi-event/DESIGN-SYSTEM.md) and [`../ui-redesign/DESIGN-SYSTEM.md`](../ui-redesign/DESIGN-SYSTEM.md). No new tokens.

## Global bar

60 px, `--surface`, hairline below, sticky. Brand mark and "PitchRank" (links to Events) · one pill nav item **Events** (filled ink pill when on the Events page; plain otherwise) · account menu on the right ("Organizer · Admin"). On phones the same three items in one row.

## Event header

On `--surface`, hairline below, inside the 1184 px measure:

- Breadcrumb: "Events" (link, `--text-2`) / event name (`--text`), 13 px.
- Title row: event name in `--font-display` 34 px (26 on phones) with the edition after it in 15 px `--text-2`; on the right the status chip (r2 chip rules) and either a neutral "Current event" chip, a "Read only" chip with a lock icon, or the **Make current** secondary button.
- Tab row: r2 pill tabs (Control room, Teams, Judges, Criteria, Results), current tab filled ink. Sticky under the global bar on desktop. On phones the row scrolls sideways, never wraps, scrollbar hidden.

## Page heads under the header

Page title in `--font-display` 34 px ("Teams", "Judges for RIXON 27", …), one line of `--text-2` help, the primary action right-aligned. Empty states: centred panel, icon in a `--sunken` circle, one sentence, one primary button.
