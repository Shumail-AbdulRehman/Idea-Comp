# Design system — many events

Source: `design/r3/v3` (approved 2026-12-04), built on `design/r2/v3` (approved 2026-12-02). This is a closed list. A token that is not here or in the [Results Board design system](../ui-redesign/DESIGN-SYSTEM.md) does not exist. Raw colour values appear only in the design-system files and in `design/`.

## Tokens

r3 adds **no tokens**. Every colour, type size, radius, control size, shadow and easing comes from [`../ui-redesign/DESIGN-SYSTEM.md#tokens`](../ui-redesign/DESIGN-SYSTEM.md) and is already defined in `apps/web/src/shared/styles/tokens.css`. The roles used by the new screens:

| Role | Token | Where |
| --- | --- | --- |
| Current-event panel | `--stage`, `--stage-text`, `--white` | Events page, the dark panel |
| Live / judging open | `--live`, `--live-ink`, `--live-bg` | Status chip with the on-air dot |
| Completed | `--ok-ink`, `--ok-bg` | Status chip |
| Setup | `--sunken`, `--text-2` | Neutral chip, "Setup" in the bar |
| Read-only banner | `--warn-bg`, `--warn-ink`, `--line` | Past-event strip under the bar |
| Destructive action | `--live-ink` fill, `--white` text | The one "Delete team" button in its dialog |
| Disabled + reason | `--gray-300` fill, `--text-2`, lock icon | "Make current" while another event judges, locked points |

## Navigation

- Organizer tabs: **Control room, Teams, Judges, Criteria, Results** (Criteria is new, before Results).
- The event name and edition in the organizer bar is the **event switcher**: a link to the Events page with a 14 px chevron, `--sunken` on hover. Judges keep the plain event name.
- Status in the bar: "Judging open" (live), "Judging closed" (ok), "Setup" (neutral, `--text-2`).
- The organizer identity reads **Organizer · Admin**; it never names an event.
- Phones (≤ 640 px): tabs never wrap; the tab row scrolls sideways with its scrollbar hidden.

## Read-only banner

A full-width strip directly under the bar, sticky with it: archive icon, **event name** in bold, "· Completed <date> · Read only", and on the right a link "Back to <current event>". `--warn-bg` fill, `--warn-ink` text, hairline below. When it shows, the main tabs are hidden and the page carries its own segmented tabs: Results, Teams, Judges, Criteria. On phones the link wraps under the text.

## Events list

- Page head: "Events", the line "One event is current at a time. Judges always sign in to the current event.", primary **New event** with a plus icon.
- **Current event panel**: the dark stage panel (`--r-lg`), the "Current event" cue with the on-air dot when judging, name in display type 34 px (28 on phones) with the edition under it, then facts — Teams "19 active of 20", Judges, Criteria, Ballots "33 of 57" — at 22 px tabular, and a light button "Open control room →".
- **Other events**: a panel of rows — name + "edition · date" · status chip · teams · criteria · winner (or "Not judged yet") · actions in a fixed 230 px column. Completed: "View results". Setup: "Set up" and "Make current". At ≤ 1100 px the counts and winner hide; on phones the actions move to their own line.
- **Empty**: a centred panel with an archive icon, "No events yet", one line, and **New event**.

## Criteria list

- A totals strip on `--sunken`: "10 criteria · Each judge scores out of 55 · A team can reach 165 with 3 judges", plus a "Points locked" chip once judging starts.
- Rows: pitch-style number, name (15 px, 650) with the description under it, "1–N points" right-aligned, then icon buttons: move up, move down (disabled at the ends), edit, remove (danger tint). While judging only the edit icon shows and it edits wording only.
- Editing happens in place: the row expands on `--canvas` with the r2 inset ink rule, fields Name, What judges look for (textarea), Highest score (select 2–10) and the hint "Judges pick a whole number from 1 to N.", with Cancel and Save.

## Team rows (organizer)

Roster rows as in r2, plus: an "Inactive" neutral chip and the ballot count "2/3" (tabular, `--text-2`) on the right, then **Deactivate / Activate** (secondary, small, fixed 118 px), edit and delete icon buttons. Inactive rows dim the number and name to 55 % opacity. Filter: segmented All / Active / Inactive with counts. Head actions: Import CSV (Setup only) and Add team.

## Dialogs

r2 dialog: 520 px (580 px for New event), `--r-lg`, `--shadow-pop`, 24 px display title, paragraphs 8 px apart, actions right-aligned 22 px below. Cancel is always focused first.

- **New event**: Event name, Edition or track (optional), Judging criteria as two choice cards — "Copy from an earlier event" with a select ("RIXON 26 · 10 criteria · 1–5"), or "Start with none". Primary: Create event.
- **Make current**: names both events; disabled primary with a lock reason while the current event is judging.
- **Can't delete**: "<Team> can't be deleted", why, and the primary action is **Deactivate <Team>**.
- **Delete team**: "Delete <Team>?", "This can't be undone", the destructive button.

## Judge: event ended

The r2 sign-in split layout: the left stage panel shows the event name and "Completed <date>"; the right side says "This event has ended", the plain explanation, and a secondary "Back to sign in". A not-yet-open event uses the same layout with "This event hasn't opened yet".

## States and motion

All r2 motion stays (`design/r2/v2/NOTES.md`). New, from `design/r3/v2/NOTES.md`:

| Element | Trigger | Property | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| New / make-current / delete dialogs | Open | r2 pop + backdrop fade | 220 ms | `--ease-out` | Fade only |
| Organizer team row | Activate / deactivate | opacity of number and name | 180 ms | `ease` | Instant |
| Criterion row | Move up / down | translateY from old place to 0, both rows | 280 ms | `--ease-out` | Instant |
| Criteria totals | Highest score changed | r2 bump | 180 ms | `--ease-out` | None |

No animation on the criterion edit form, the Events list or the event switcher.

## Accessibility

Icon buttons carry labels that name the item ("Move Problem & Beachhead Market Specificity up", "Delete Kiln"). Disabled actions keep a visible reason. The banner is a `note`; the totals strip is a `status`. Every new screen stays without page-level horizontal scroll at 390 px.
