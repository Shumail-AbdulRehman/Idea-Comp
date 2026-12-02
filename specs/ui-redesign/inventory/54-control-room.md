# Spec 54 inventory

| Piece | Path | Reuse |
| --- | --- | --- |
| Organizer Control Room | `apps/web/src/features/presentation/presentation.tsx` | Stage controls, judge progress, lifecycle confirmations, and ballot matrix for the presentation contract. |
| Control Room route | `apps/web/src/features/presentation/route.tsx` | Existing presentation read, refresh and commands. Passes the typed competition status to the organizer shell and uses the returned presentation to identify the team in the toast. |
| Control Room styles | `apps/web/src/features/presentation/presentation.css` | Stage layout, judge meters, keyboard-accessible matrix scroll, and native dialogs using the Stage Desk tokens. |
| Control Room tests | `apps/web/src/features/presentation/presentation.test.tsx` | Stage commands, toast and failure, owed states, matrix filter, close confirmation, start, and reopen. |

The presentation query supplies the active pitch and the ordered roster. Missing ballots for earlier pitches appear as owed while a team is on stage. With the stage clear, the matrix still shows each submitted ballot and the overall missing count.
