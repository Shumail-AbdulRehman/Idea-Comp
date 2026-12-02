# PitchRank r2 — design brief

## Product

PitchRank is the judging desk for RIXON 26, a live software pitching competition. Three judges score about 20 teams against ten official criteria (1–5 each, 50 per judge, 150 per team). One organizer runs the stage order, watches ballots arrive and closes judging when every ballot is in. Submissions are final. There are no drafts.

**The one job:** while a team is on stage, a judge must know who is pitching, score them in under a minute without losing their place, and trust that the score is final once sent.

## Scene

Judges sit at a lit front table in a university hall, laptop or phone in front of them, eyes moving between the stage and the screen. The organizer sits at a desk near the projector, watching the clock and the ballot count. Sessions run for hours. Light interface, high contrast, large targets, no glare-heavy colour fields except where the live state needs them.

## Screens

| Screen | Role | What it must establish |
| --- | --- | --- |
| Sign in | Both | Event identity, judge ID or organizer email, clear errors |
| Judge desk | Judge | Who is on stage, pitch clock, the one action, run of show, what you still owe |
| Scorecard | Judge | Ten criteria scored fast by pointer or keys 1–5, running total, criteria map, final confirmation, submitted read-only state |
| Leaderboard | Judge | Provisional ranking with a common-scale bar, ties, hidden peer scores, awaiting group |
| Team brief | Both | Business model, team and contacts, the score action |
| Control room | Organizer | Stage control, pitch clock, ballot matrix by judge, close blocked with the reason |
| Results | Organizer | Final standings after close, per-judge totals, export and print |

## Constraints

- Rebuilt later in React 19 + hand-written CSS on tokens (Tailwind 4 available), lucide icons, self-hosted fonts. The prototype is the picture, not the code.
- Static, opens from disk. CDN fonts allowed in the prototype only.
- Sample data only. Team names and projects are synthetic. Judge names are the event's real panel, supplied by the user.

## Brand input

Open. Keep the PitchRank name and the RIXON 26 title. The previous Stage Desk look is evidence, not authority.

## Anti-goals

- No marketing hero, AIDA page structure, scroll pinning for effect, parallax or stock photography (gpt-taste's page rules are set aside for an app surface; its randomised type and component seeds, label bans and contrast checks still apply).
- No 224 px navigation rail for four links, no same-size card grid as page structure, no eyebrow labels, no gradient text, no progress rings.
- No visible draft concept. Unsubmitted scores may be protected on the device, never presented as a saved draft.
- Times always in the viewer's local time.
