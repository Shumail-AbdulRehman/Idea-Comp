# Spec 20 — Browser suite for the UX overhaul

**Status:** Done
**Depends on:** Spec 07, Spec 09, Spec 10, Spec 11, Spec 12, Spec 13, Spec 14, Spec 15, Spec 16, Spec 17, Spec 18, Spec 19
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/ux-overhaul.spec.ts`, `../e2e/fixtures.ts`, `../e2e/data.ts`, `../e2e/judging.spec.ts`, `../e2e/organizer.spec.ts`, `../e2e/multi-event.spec.ts`, `../e2e/nav-redesign.spec.ts`, `../e2e/redesign.spec.ts`, `../e2e/judge-panels.spec.ts`, `ux-overhaul/inventory/20-e2e-suite.md`
**Reuses:** `../playwright.config.ts`

## Goal

The whole browser suite passes on the new structure, and every user-reachable change of this set has a flow.

## Scope

Update existing tests that relied on the old header, Events button, event header, Make current in rows, Start judging in the Control room or the review badge (fix tests, never the app; an app bug becomes a note in the Log naming the spec to reopen). New `ux-overhaul.spec.ts`:

| # | Flow | Proves |
| --- | --- | --- |
| 1 | New event → lands on Setup; add a team, a judge (credentials shown once), keep criteria; Make current; Start judging | Checklist states, locks and the start path (specs 09, 10, 12) |
| 2 | While another event judges, open a Setup event | Make current locked with the other event's name (10) |
| 3 | Switch tabs Control room → Teams → Judges → Results and back | The bar stays the same DOM node; no skeleton on the second visit (08) |
| 4 | Slow the page API (route delay 800 ms) on Teams | The teams skeleton shows inside the shell, then content (05, 08) |
| 5 | Abort refetches on Control room | "Reconnecting" mark and the offline note; content stays (08, 11) |
| 6 | Bring next on stage, Clear stage from ⋯, Jump to | Presenter commands; Who to chase updates after a ballot (11) |
| 7 | Teams: no "need review" text; row opens the drawer; edit saves | Decision 2, drawer (12) |
| 8 | Judges: Remove disabled with reason after a submission; Reset password | Row menu rules (12) |
| 9 | Criteria while judging | One lock note; wording-only edit (13) |
| 10 | Results while judging, then close judging | Standings so far with waiting list → Final results with Export (02, 14) |
| 11 | Judge: desk owed strip → scorecard → keys 1–5 → review → submit | Owed links, scorecard kept, toast (15, 18) |
| 12 | Judge phone 390×844: score with the bottom dock | Dock reachable, no sideways scroll (18) |
| 13 | Judge teams filters and brief; leaderboard waiting list | 16, 17, 19 |
| 14 | Sign in as judge and as organizer with "Judge ID or email" | 07 |
| 15 | Every page at 1440, 1024, 390 | No sideways scroll; screenshots to `output/ux-overhaul/20/` |

## Explicit non-scope

- Final re-check and inventory → spec 21.

## Reuse first

- Existing fixtures and data helpers; extend them for 1–20 judges.

## Steps

1. Run the suite; fix outdated tests.
2. Write the 15 flows.
3. Run everything.

## Done when

- [x] `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/google-chrome PITCHRANK_E2E_DATABASE_URL=postgresql://pitchrank@127.0.0.1:55433/pitchrank_e2e npm run test:e2e` passes with 0 failures including the 15 new flows; counts in the Log. [e2e]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — Rechecked the scorecard flow after scoping roster name checks to the list, where each name includes decorative initials. The first full run also found that the password-reset scenario revoked the session reused by the keyboard-scoring scenario. The reset now targets the third judge, outside the shared browser sessions. The three focused drawer, reset and keyboard-scoring flows passed.
- **2026-12-08** — Browser flow 07 discovered the team drawer could submit when opening edit mode. Fixed in the owner, spec 12 (`organizer-setup/roster-team.tsx`), and asserted that only Save sends a PATCH containing the edited title.
- **2026-12-08** — W6 passed. Playwright 58/58 in one worker, including 15/15 overhaul flows. Vitest 380/380 across 51 files with two workers. Typecheck, lint and build passed. The viewport flow saved 45 captures across 15 screens and states in `output/ux-overhaul/20/` at 1440×900, 1024×768 and 390×844 and found no horizontal page overflow.
