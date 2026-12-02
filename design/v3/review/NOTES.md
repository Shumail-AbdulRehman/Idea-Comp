# Judge Dashboard design review

## Project audit

The repository has design previews in `design/v1`, `design/v2` and `design/v3` and planning documents under `docs/`. The working v3 uses `index.html` as the shell, `preview.js` for hash routes and fixture state, and `style.css` for CSS variables and styles. Its judge routes are Overview, Teams, My Evaluations, Evaluation and Leaderboard, alongside sign-in and organizer pages. Geist Variable is locally bundled. Icons in v3 are inline paths with consistent strokes and have no package dependency.

The file inventory contains no app `package.json`, React/TSX files, Tailwind configuration, shadcn `components.json`, or production routing and component architecture. These are proposed in the product plan. The review uses the existing demo team names, rubric and totals and adds a fictional judge display name. The Stage Desk action links to the existing interactive demo ballot.

The UI UX Pro Max searches confirmed direct progress labels, visible focus and comparative horizontal bars. The automated system suggestion also included glass surfaces and a marketing hero, which add noise for a judge scanning a live queue. Frontend Design informed the pitch-order motif and restraint elsewhere. Design System informed the primitives, aliases and reusable component roles in `DESIGN.md`.

## A. Stage Desk · recommended

```
[ RAIL ]  [ Event / session status                     ]
[      ]  [ Judging desk                 Leaderboard  ]
[      ]  [ Now presenting / Team / Continue     08 09 10 11 ]
[      ]  [ Personal progress      ] [ Up next        ]
[      ]  [ Recent submissions                        ]
```

Deep navy gives the active pitch a clear place in the page hierarchy. Its order marker represents the presentation sequence. Section headings and progress labels use a stable left alignment. Blue holds action and selection, mint shows a positive state, and amber marks a draft. This direction is strongest for judges who need to resume a ballot during a presentation and glance ahead without reading a long schedule.

## B. Pitch Ledger

```
[ RAIL ]  [ Event / session status                     ]
[      ]  [ Judging desk                 Leaderboard  ]
[      ]  [ Order / team / stage or action            ]
[      ]  [ Previous / current / next / upcoming       ]
[      ]  [ Personal progress                          ]
[      ]  [ Recent submissions                         ]
```

Violet selection and a compact running order put adjacent pitches in one contiguous surface with the active team highlighted inline. This direction shows more of the queue immediately, which suits a judge checking order frequently. Stage Desk offers a clearer entry point for the primary live task. The ledger remains a prospective pattern for the separate Teams view.

## Browser review

Captured both directions at 1440 × 900, 1024 × 768 and 390 × 844 with Playwright. The first pass exposed a wrapped mobile navigation row and a cramped current-team label in Pitch Ledger. The final preview fits navigation on one row at 390 px and gives the ledger action its own row. Verified the main action is visible at every size, meets the 44 px height target, and opens Team Nova in the existing scoring preview. The final browser pass reported no page overflow or script errors and confirmed keyboard focus and all 24 progress segments.

| Direction | 1440 × 900 | 1024 × 768 | 390 × 844 |
| --- | --- | --- | --- |
| Stage Desk | [Desktop](../../../output/playwright/pitchrank-stage-1440x900.png) | [Tablet](../../../output/playwright/pitchrank-stage-1024x768.png) | [Phone](../../../output/playwright/pitchrank-stage-390x844.png) |
| Pitch Ledger | [Desktop](../../../output/playwright/pitchrank-ledger-1440x900.png) | [Tablet](../../../output/playwright/pitchrank-ledger-1024x768.png) | [Phone](../../../output/playwright/pitchrank-ledger-390x844.png) |
