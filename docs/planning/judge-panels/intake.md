# Intake — 2026-12-05 (AskUserQuestion, one batch)

| Question | Answer |
| --- | --- |
| Can the organizer add or remove judges after judging has opened? | Add yes, remove only if unscored (Recommended) |
| Largest number of judges per event? | Up to 20 (Recommended) |
| How to show scores when panel sizes differ? | Total, plus average per judge (Recommended) — ranking stays by total |
| How should the UI/UX improvement be done? | Free text: the Events button looks hidden at the top while other buttons are more visible; everything centered or in cards looks like AI slop; add creativity. → Treated as: full design pipeline (prototype first, approval before specs). |

Unanswered, defaults recorded as open questions: minimum stays 1 judge to open judging; a judge added mid-judging must submit every active team's ballot before judging can close.

## Design outcome — 2026-12-05

Codex built an r4 prototype (events rail, "production desk" look). The user rejected it: "man previosu deisgn was so good this is so trash degn in the previosu deisgnfix only the placement of buttona nd ux". Decision: keep the current shipped design (r2/r3 tokens + nav-redesign shell). No new visual direction; fix button placement and UX only. The rejected prototype was moved to `output/judge-panels/rejected-r4/` (git-ignored) and must not be used.

Button/UX problems found in the current screens (`output/nav-redesign/86/`):
1. Top-bar **Events** is plain grey text unless on the Events page — reads as hidden.
2. Page primary actions (Add team, New event, Add judge) sit level with the subtitle, not the title.
3. Event header status chips sit far right, detached from the event name; Make current floats there too.
4. Control room: Close judging lives in a separate card away from the ballot count; judges listed as fixed "Seat 1–3".
5. Teams: every row repeats Deactivate + edit + delete — heavy and noisy.
6. Judges: three fixed "Seat" cards; no room for larger panels.
7. Events list: name link, chevron and Make current are separate targets; rows aren't one clear target.
