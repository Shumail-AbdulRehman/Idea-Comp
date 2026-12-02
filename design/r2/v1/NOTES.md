# v1 — gpt-taste

**Direction: Results Board.** A light judging desk built like a broadcast results graphic: ink-black stage panels, an on-air red that means only "live", green that means only "scored", and big Cabinet Grotesk numerals for totals and ranks. The run of show is a horizontal accordion where the team on stage expands and everyone else stays a numbered slice.

## Randomised picks (simulated, seed = prompt length 157)

```
font            = fonts[157 % 4]        -> Cabinet Grotesk (display only; Geist stays the UI face)
components      = Horizontal accordions, Feedback carousel
motion paradigms= Image scale & fade, Scroll pinning split
```

- Horizontal accordion → the **run of show** strip on the judge desk.
- Scroll pinning split → the **scorecard**: ballot summary pinned left, criteria scroll right.
- Feedback carousel and image scale/fade → set aside. The brief bans imagery and decorative scroll motion on an app surface.
- AIDA structure, hero, `py-32` section spacing → set aside per brief (Operate surface).

## Type and colour

| Choice | Why |
| --- | --- |
| Cabinet Grotesk 800 for team names, totals, ranks | Scoreboard numerals with character; never used for labels or body |
| Geist for UI and body | Already licensed and self-hosted in the app |
| Ink `#0C1220` primary, white surfaces, gray-50 canvas | Light for a lit hall; ink carries action and selection |
| On-air red `#E5484D` | The tally light. Only for "on stage" and the one live action |
| Green `#1D8A5A` / amber `#9A5B06` | Scored / missed-and-still-open. Never decorative |

## UX changes from the shipped app

- Top bar with three judge tabs replaces the 224 px rail.
- Pitch clock with the 5–7 minute window that criterion 9 scores against.
- "You still owe" list surfaces missed teams before the judge falls further behind.
- Scorecard: keys 1–5 score and advance, criteria map jumps, the confirmation lists all ten scores, phone gets a fixed total-and-submit dock.
- Leaderboard: one common 0–150 bar scale, ties labelled, awaiting teams say exactly why.
- Organizer control room: one big "Bring next team on stage" action, per-judge lag, a ballot matrix, the close button explains its lock.
- Organizer Results screen with podium, per-judge totals, CSV and print.
