# 17 — Team brief

- `features/teams/profile.tsx` wraps the existing profile query in the brief `PageState` and links to scoring or the submitted ballot.
- `TeamProfileSummary` retains its props and renders the existing nonempty registration fields, section links and roster.
- The brief has three columns at wide widths, two on tablet and one on phones. The organizer drawer continues to reuse the same summary.
