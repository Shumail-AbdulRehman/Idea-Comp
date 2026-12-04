# r3 v1 — the idea (multi-event)

Direction: keep the approved r2 Results Board world exactly (tokens, Geist + Cabinet Grotesk, ink/red/green/amber roles) and add the multi-event screens inside it. The admin tool is an Operate surface, so gpt-taste's marketing rules (AIDA, heroes, GSAP scroll effects, stock imagery) do not apply; the brand and layout language of r2/v3 are a fixed input.

Built on a copy of `design/r2/v3`. New code lives in `events.js` and `events.css`; `app.js` only gained an event switcher in the organizer bar, a Criteria tab, a `setup` state and an optional banner slot.

New screens (review strip, left side):

| Screen | Hash | Purpose |
| --- | --- | --- |
| Events | `#events` | Current event in the dark stage panel, other events listed with status, size, winner |
| No events | `#events?state=empty` | First run |
| New event dialog | Events → New event | Name, edition, criteria copied from an earlier event or none |
| Make current (blocked) | Events → Make current | Only one event judges at a time |
| Criteria, setup | `#criteria` | Add, reorder, edit, remove; highest score per criterion (2–10); totals line |
| Criteria, judging | `#criteria?state=live` | Wording only; points and list locked |
| Teams, live | `#roster` | Add, edit, activate/deactivate, delete while judging; ballots per team |
| Delete blocked | `#roster?state=blocked` | Team has submitted ballots → offer deactivate |
| Delete team | `#roster?state=delete` | No ballots → confirm permanent delete |
| Past event | `#archive` | Read-only banner, Results / Teams / Judges / Criteria tabs |
| Judge: event ended | `#ended` | A judge of a completed event signs in |

Random choices: none. Layout reuses r2 patterns (dark stage panel = "current", roster list rows, block lists).
