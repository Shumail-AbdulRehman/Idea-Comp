# PitchRank MVP

PitchRank gives three judges one place to find the team on stage, score it independently, and submit a ballot. The organizer can see who has yet to submit. Judges can see private live standings as teams reach three submissions.

## Event setup and lifecycle

| State | What the organizer can do | What judges can do |
| --- | --- | --- |
| Setup | Configure branding, active teams/order, exactly three active assigned judges and the supplied RIXON 26 rubric. Preview and commit team CSVs, prepare judge accounts, and review the read-only rubric. | Sign in and see the event and roster. Scoring opens when judging starts. |
| Judging in Progress | Select, clear, or advance the current team without wrapping the list. See team × judge submission status; unlock a specific ballot with a reason. Update display and team descriptive details, and reset an assigned judge's password if needed. | Score any active team with automatic draft saving, submit, view their own ballots, and check private standings. |
| Completed | Reopen into Judging in Progress with an audit entry. | View submitted ballots and completed standings. |

Start locks the three assignments, active teams, presentation order and rubric. This keeps the ballot denominator and required submissions stable. Completion requires a submitted ballot for every active team × assigned judge pair, with an actionable list of outstanding pairs. At 24 teams that is 72 submissions. Reopening preserves scores and configuration. A production restart or return to Setup that discards evaluations is outside this MVP. Demo reset is explicit and limited to the marked demo competition.

## Scoring workflow

Open the current team from Overview or choose a team in presentation order. See project context, a 1–5 legend and an initially unselected row of five large controls for each active criterion. The preview updates immediately. Save drafts automatically shortly after scores or remarks change. Optional remarks stay private to the judge. A confirmation shows the total before submission and offers the next eligible team afterward.

| Ballot state | Behavior |
| --- | --- |
| Not Started | No evaluation row yet. |
| Draft | Partial scores and remarks persist. All active criteria are required to submit. |
| Submitted | Read-only. Only the organizer can reopen a specific ballot while judging is in progress. |
| Unlocked | Back to Draft with prior selections retained. The submission disappears from team progress and ranking until resubmitted. Other judges' scores for that team are again hidden from that judge. |

Write scores, comments, status and timestamps in one transaction. Use a revision precondition for draft and submit requests so stale autosaves and multiple tabs cannot overwrite a newer revision or a submitted ballot. While disconnected, show the unsaved state and offer retry. Review the latest draft before resolving a conflict. Full offline judging is outside scope.

The only active rubric is the supplied [RIXON 26 software scorecard](rixon26-rubric.md). It contains ten criteria worth five marks each, for 50 marks per judge and 150 per team.

## Results and privacy

Each submitted judge total is the integer sum of the saved scores. For N criteria, its maximum is 5 × N and a team's maximum is 15 × N. The team total sums the three submissions. Average is total ÷ 3 and percentage is total ÷ maximum × 100. Round only for display. An active team becomes eligible at 3/3. Sort eligible teams by integer total and assign dense ranks so a tie at one rank does not skip the next. Label mid-event standings provisional because more teams may qualify. Sort inside a tie by presentation order for a stable display.

Show only completion state on incomplete rows until the viewer has submitted for that team. After the viewer submits, individual submitted scores may be shown, with pending labels for missing ballots. Unrank incomplete rows and omit combined result fields until complete. This excludes drafts, private remarks, unauthorized results, and scores from the admin completion view. Judges who are unassigned, signed out or inactive cannot read the leaderboard. An unlock both removes the team from the ranks and restores any applicable visibility restriction.

Track two different numbers. Individual progress is the judge's submitted ballots ÷ active teams. Event progress is submitted ballots ÷ required ballots. “Pending evaluations” means missing ballots, while “Fully evaluated teams” counts teams at 3/3.

## Build shape and demonstration

Use one TypeScript workspace with a React/Vite client, an Express API, a small shared contract package and PostgreSQL via Prisma. Use the requested libraries. Express can serve the built client at the same origin in deployment. Socket.IO sends invalidation signals after a commit, and the authenticated HTTP API provides the current permitted view after these signals and reconnect. Keep one process, one database and a simple migration and seed command. Run locally with Node, PostgreSQL (local or remote) and environment variables. Keep the hosting provider open.

Use a server-side opt-in demo mode with fictional, replaceable dataset and quick entry via a guarded demo-only route. Demo credentials are hashed in the database. Seed 24 teams, three judges, one admin, the ten official RIXON 26 criteria, mixed submission states, a first-place tie and a lower tie. Include a scripted two-judge walkthrough and atomic demo reset that restores those standings while leaving other competitions and accounts untouched. Use competition settings and CSV preview/import for the real data, and start official judging from a clean Setup state. The competition logo can be configured by URL.

A single event is exposed in the MVP. Multiple-event navigation, participant registration, a public results page, rubric weights, tie-breaking, judge substitution mid-event, file storage, exports, and infrastructure beyond Node and PostgreSQL are outside scope.

## Acceptance walkthrough

1. Sign in as Judge 1 and Judge 2 in separate browser sessions and as Admin in a third.
2. Advance presentation in Admin and see judge dashboards update without refreshing.
3. Save a draft, reload it, and complete it. Verify another judge cannot edit it and only receives permitted completion and score data.
4. Submit the final missing ballot for a team. Verify the team moves into the standings, including a tie if its total matches.
5. Unlock the submission, verify the team returns to incomplete, then resubmit and confirm standings recover.
6. Attempt to close with missing ballots. Complete the matrix, close, and verify scoring is locked. Reopen only through the explicit admin control.
7. In Setup, verify the sole RIXON 26 rubric, import a validated team CSV, and assign three judges using replacement demo fixture data. Verify the form uses 10 criteria and a 50-point maximum per judge.
8. Restore demo data and verify production mode exposes neither demo sign-in nor demo reset.
