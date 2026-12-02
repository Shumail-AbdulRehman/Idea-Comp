# Team brief

- `apps/web/src/features/team-profile/team-profile.tsx` renders the team header, registration facts, section index and member roster for both profiles. The index uses URL fragments and follows the visible brief section while scrolling.
- `apps/web/src/features/teams/profile.tsx` uses the existing judge dashboard and roster reads for the live cue and ballot action. The action opens the existing scorecard route.
- The assigned-judge brief and organizer profile keep their authorized contact links and original notes. `TeamProfileSummary` defaults to masking SAP IDs, emails, phone numbers and source notes. The scorecard continues to use the existing public profile projection.
