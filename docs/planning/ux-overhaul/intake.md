# Intake — UX overhaul (r5), 2026-12-07

Asked in one batch. Answers verbatim.

| Question | Answer |
| --- | --- |
| Look and feel: evolve the current look or a brand-new look? (r4 was rejected) | Evolve current look (Recommended) |
| Which parts feel most confusing? (multi-select) | Organizer navigation, Setting up an event, Running live judging, Judge side |
| Which "warning related to teams" should go? | 'Member details need review' |
| How much may the design touch the judge scoring page? | Keep it, only restyle (Recommended) |

Consequences:

- Brand input = **user-supplied, fixed**: the shipped palette in `apps/web/src/shared/styles/tokens.css` and the fonts Geist + Cabinet Grotesk. No stage may swap them.
- Scope covers every organizer and judge screen plus sign-in, and a page-specific loading skeleton for each.
- The "You still owe N ballots" judge warning stays.
- Not asked, defaulted (listed as Open questions later): no new product features (no timers, no score edits after submit, no new roles); API stays as is unless a screen needs an existing field shown differently.
