# 14 — Organizer results

- `features/results/results.tsx` renders provisional and final standings from the same rankings, plus a waiting panel for incomplete ballots.
- The results route uses `PageState`. During judging it reads the current presentation to distinguish teams waiting for ballots from pitches still ahead.
- Print and CSV export stay final-only. The current completed event can reopen judging from Results using the existing lifecycle endpoint.
