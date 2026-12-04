# r3 v3 — impeccable (critique, then polish)

v2 copied unchanged, then one critique round over the new screens at 1440×900, 1024×768 and 390×844 (Chromium, no console errors, no page-level horizontal overflow). Mode: Operate.

## Fixed

| Finding | Priority | Fix |
| --- | --- | --- |
| Viewing a past event still showed the live event's Control room / Teams / Judges tabs, so it was unclear which event they acted on | P1 misleading state | Past event hides the main tabs; its own Results / Teams / Judges / Criteria tabs sit under the read-only banner |
| Organizer badge said "RIXON 26" on every event | P1 misleading state | Badge reads "Organizer · Admin"; the event name lives only in the switcher |
| Five organizer tabs wrapped on phones ("Control room" broke over two lines, the active pill became a blob) | P2 responsive | Tabs never wrap; the row scrolls sideways on phones |
| Event rows: status chips and numbers did not line up between rows with one vs two actions | P2 layout | Fixed-width action column |
| Dialog paragraphs and buttons were crowded | P3 spacing | Paragraph gap and 22px above actions |
| "Completed events are read-only" note wrapped badly on phones | P3 | Section notes hidden on phones |

## Left open (for implementation)

- The past-event standings table scrolls sideways on phones; the app's existing Results screen already turns rows into labelled cards there, and the past-event view must reuse it.
- Activate/Deactivate in the review drops its icon after a toggle (prototype script only).
- Criteria highest score: 2–10 in the select; the scorecard keeps the r2 1–5 picker with labels for 5-point criteria and shows plain numbers for other maxima (no new scorecard design; see the spec).
