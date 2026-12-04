# Multi-event — intake (2026-12-04)

| Question | Answer |
| --- | --- |
| How should many events co-exist? (Today one event per server, chosen by `COMPETITION_SLUG`.) | **One live at a time.** Admin creates many events; one is marked current. Judges always land in the current event. Old events stay readable for the admin. |
| Judge accounts across events? | **Fresh per event.** Each event creates its own judge accounts; old ones stay tied to the old event. |
| What can the admin change in criteria, and when? | **Free in Setup, text only live.** Setup: add/remove/reorder, set each one's max score. Once judging starts: only rename / edit description. |
| Deleting a team during judging when it already has submitted scores? | **Block; offer deactivate.** Delete only if no judge has submitted for that team; otherwise mark inactive (scores kept, hidden from rankings). Add/edit/activate/deactivate allowed any time while judging. |
| Design r3 (`design/r3/v3`) | **Approved 2026-12-04** — "i approve the deisgn amke specs only dont impelment it". |

Not asked, decided in spec 59 as the conservative default (see `specs/multi-event/README.md#open-questions`):

- The panel stays three judges per event.
- Each criterion's highest score is a whole number from 2 to 10; the lowest is always 1.
- Only a Setup event can be made current, and only while the current event is not judging.
