# 16 — Judge teams

- `features/teams/teams.tsx` displays teams in pitch order with To score, Scored and All filters, search and the appropriate row action.
- The roster reads the shared judge teams query and uses the `jteams` `PageState` skeleton.
- Recent ballots supply scores immediately. Older submitted scores load from the existing individual ballot endpoint when the row is visible.
