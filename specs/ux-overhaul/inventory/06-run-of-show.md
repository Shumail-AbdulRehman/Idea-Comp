# Spec 06 inventory

- `RunOfShow` takes a summary line and pitch-ordered `RunOfShowTeam` entries. Each entry provides a pitch number, short label, link, accessible name and state. Partial entries add a fraction and scored entries can show a score.
- The strip links each team to its caller-supplied route and displays a legend for the states present. On phones the strip scrolls internally and brings the active pitch into view.
- `pitchLabel(order)` formats numbers with a leading zero for single-digit pitches.
