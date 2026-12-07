# Splits — UX overhaul (2026-12-07)

| Feature (decision) | Specs |
| --- | --- |
| Look kept, new tokens and motion (1, 9) | 01 tokens/motion |
| Navigation (5) | 03 menu/drawer/dialog → 04 bar and tabs → 08 frames |
| Loading (9) | 05 skeletons → 08 frames + PageState → every screen's route |
| Setup flow (6) | 10 checklist + event root |
| Live judging (7) | 06 run-of-show → 11 control room |
| Results while judging (8) | 02 contract + API → 14 results page |
| Team warning removed (2) | 12 teams and judges |
| Judge side (3, 4) | 15 desk, 16 teams, 17 brief, 18 scorecard, 19 leaderboard |
| Sign-in | 07 |

Rejected splits:
- **Teams and Judges as two specs** — both live in `organizer-setup/setup.tsx` (721 lines) with one route; two owners of one file is a conflict and a separate refactor spec would still own files the screen specs must edit. One Heavy spec splits the file and builds both pages.
- **Setup checklist inside the Control room spec** — different page, different state; the event root route belongs to the checklist spec so the Control room spec only owns its page.
- **Shell + frames as one spec** — the shell is presentational and testable alone; frames carry the data/loading logic. Two specs keep each under the size limit.
- **Numbering from 99** — the runner reads two-digit numbers; the set restarts at 00 in its folder.
