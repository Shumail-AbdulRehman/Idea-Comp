# Design brief — r4: organizer redesign + judge panels of any size

## Product

PitchRank runs live startup-pitch competitions. An **organizer** creates events, loads teams, assigns judges and criteria, opens judging, watches ballots come in live in the Control room, closes judging and publishes Results. **Judges** score each team on their phone. Many events exist; one is *current*; past ones are read-only.

The one job: during a live event, the organizer must see at a glance where judging stands and act in one move.

## Why a redesign (the user's words)

"The UX is confusing because the Events button is on top like hidden and other buttons are more visible. Why is everything centered or in cards — typical AI-slop design that looks AI generated. Add creativity."

Current screens for reference (what to move away from): `output/nav-redesign/86/*.png` and `design/r3/v3/index.html`.

## New capability the design must show

Panels of **1 to 20 judges** per event (no more fixed "three seats"). Judges can be added while judging is open; a judge who has scored can't be removed. Results rank by **total** and also show **average per judge**.

## Screens to design (one prototype, every screen reachable)

1. **Navigation** — Events must be the obvious, primary way around: the user moves between events and inside one event without hunting. Show the current event, its status, and the event's own sections (Control room, Teams, Judges, Criteria, Results).
2. **Events** — list of all events (current, setup, completed) and New event.
3. **Control room** (judging open) — a panel of **7 judges** × 18 teams: live ballot progress, who is missing what, next action (close judging). Also a state with **1 judge** and one with **14 judges** to prove it scales.
4. **Judges** — any number of judges: add, rename, copy/regenerate login ID, remove (blocked with a reason when they have scored); show each judge's progress. Show a Setup event with 0 judges (empty state) and a live one with 7.
5. **Teams** — roster with live add/deactivate (existing behaviour), import CSV entry point.
6. **Results** — podium + full table with total, average per judge, per-judge totals for a 7-judge panel; CSV/print.
7. **Judge scoring (phone 390 px)** — the judge's team list and the scorecard (unchanged behaviour; restyle only so it belongs to the same system).

## Constraints

- Rebuilt later in React 19 + plain CSS with custom properties (no Tailwind classes in the prototype's intent; tokens only). Icons: lucide. Keep it buildable: no canvas/WebGL, no heavy libraries.
- Static prototype: HTML/CSS/JS opening from disk, realistic Pakistani university startup-competition data (team names like those in RIXON 26: Digital Saathi, Omni Seller Ai, TruthLens AI, CalNet, HealthDastaan…; judges with realistic names).
- Must work at 1440×900, 1024×768 and 390×844. Organizer screens are used on laptops and phones.
- Accessibility: WCAG AA contrast, visible focus, 44 px touch targets on phones, `prefers-reduced-motion`.

## Brand input

**Open.** No fixed palette or font. Professional, trustworthy (it decides competition results), precise, modern — event-production / broadcast-control-room quality, not a template dashboard.

## Anti-goals

- Everything centered; stacks of identical rounded cards; centered empty-state cards as the main layout.
- A top bar where the primary navigation looks secondary.
- Generic SaaS dashboard (KPI tiles row + chart + table), purple/blue gradients, glassmorphism, emoji.
- Decoration that slows the organizer during a live event.
