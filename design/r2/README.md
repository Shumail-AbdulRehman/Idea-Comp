# PitchRank r2 design review

Second design round, requested 2026-12-02: "improve the ui and ux of this project deeply… just show me updated design". Design only. The first round (`../v1–v3`, Stage Desk) stays as it was.

**Open:** [v3/index.html](v3/index.html). The yellow strip at the top is review chrome: it switches screens and states. Try the scorecard with keys 1–5, open **Submit ballot**, and use **Bring … on stage** in the control room.

| Stage | Skill | Folder |
| --- | --- | --- |
| Brief | — | [brief.md](brief.md) |
| v1 | gpt-taste | [v1](v1/index.html), [notes](v1/NOTES.md) |
| v2 | animate | [v2](v2/index.html), [motion table](v2/NOTES.md) |
| v3 | impeccable | [v3](v3/index.html), [critique and fixes](v3/NOTES.md) |

## Decisions this design asks for

These change product behaviour, so they need a yes before any spec is written:

1. **Organizer Results screen** with per-judge totals, CSV export and print after judging closes. Today the organizer never sees scores.
2. ~~Pitch clock~~ — **declined by the user 2026-12-02** ("there shouldnt be a time showing for each participant"). Removed from v3.
3. **Scores held on this device until submit.** Protects against a reload losing a half-scored ballot. Not a draft: nothing is sent to the server.
4. **Judge nav reduced to Desk, Teams, Leaderboard.** "My evaluations" becomes the Scored filter on Teams.

**Status:** v3 approved 2026-12-02 ("Approve as is"). Pitch clock removed at the user's request. Implementation specs: [specs/ui-redesign](../../specs/ui-redesign/README.md) (42–58, validated).
