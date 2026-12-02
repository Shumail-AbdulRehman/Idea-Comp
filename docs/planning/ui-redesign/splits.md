# Splits — UI redesign

- One spec per screen, because routes and features are auto-discovered, so screens share no files.
- Shells (47) are split from screens because both frames are hot files.
- Unsent scores (45) are split from the scorecard (50), so the storage rule has its own tests.
- The results API (46) is split from the results screen (56): one is the API boundary, the other the UI boundary.
- Rejected: one "restyle everything" spec (far too big); a separate run-of-show spec (only the desk uses it now); a pitch-clock spec (removed by the user).
