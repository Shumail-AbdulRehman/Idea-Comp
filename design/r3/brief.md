# r3 design brief — many events

Product: PitchRank, the judging desk for startup pitch events. The organizer (admin) now runs many events over time.

Screens to design: Events (current + others, create), New event, Criteria editor (setup and during judging), Teams managed during judging (add, edit, activate/deactivate, delete with guard), a past event read-only, and the judge's "event ended" sign-in.

Stack limits: React 19 + Vite + Tailwind 4 with the tokens in `apps/web/src/shared/styles/tokens.css`; screens are rebuilt as components.

Brand input (fixed): the approved r2 design, `design/r2/v3` (approved 2026-12-02) — palette, Geist + Cabinet Grotesk, components. No new colours.

Anti-goals: a generic admin template; anything that lets the admin break submitted ballots by accident; anything that puts an old event in front of judges.

Decisions from intake (2026-12-04): one current event at a time; judge accounts are fresh per event; criteria are free in Setup and wording-only once judging starts; a team with submitted ballots cannot be deleted, only deactivated.
