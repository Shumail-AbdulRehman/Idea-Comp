# Spec 24 — End-to-end suite

**Status:** Done
**Depends on:** 01-23
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `playwright.config.ts`, `e2e/`
**Reuses:** `ARCHITECTURE.md`, `README.md`

## Goal

Exercise the integrated judge and organizer paths in independent browser sessions.

## Scope

- Boot a disposable seeded local database and application. Use Chromium, keep failure traces, reset isolated data per flow, and keep the suite container-free.
- Prove sign-in and revoked roles, live presenter synchronization across sessions, independent autosave and revision safety, complete and incomplete submission behavior, ranking ties and privacy.
- Prove setup CSV, the sole RIXON 26 rubric, frozen panel/roster, audited unlock and rerank, missing-close prevention, completion/reopen and safe demo reset.
- Write failures with relevant identities, scope and screenshots. Fix test defects here and file app fixes as separately scoped work.

| Flow | Built by | Expected outcome |
| --- | --- | --- |
| Login, logout and denied access | 08, 15 | Session rules hold after reload |
| Judge overview and organizer stage | 09, 17, 21 | Presenter and next pitches change on connected dashboards |
| Teams, search, filter and personal queue | 12, 18 | Team links and judges see their own status |
| Score, autosave, resume, submit | 11, 19 | Data persists and submitted rows become read-only |
| Live standings and ties | 04, 13, 16, 20 | Eligible totals, masked peers and dense ranking are correct |
| Setup and real-data replacement | 10, 22 | CSV imports, all ten supplied rubric criteria render, and frozen fields stay locked |
| Unlock, close and reopen | 09, 11, 21 | Audit, missing-close rejection and rank recalculation |
| Demo reset and production guard | 14, 23 | Clean repeatable fixtures and protected demo actions |

## Explicit non-scope

- Clean install and full-suite audit → spec 25.

## Reuse first

- Review `ARCHITECTURE.md`, `README.md` and match the owned boundary to the existing record.
- For implementation, inspect the inventory fragments from consumed specs before adding local replacements or dependencies.

## Steps

1. Read the design or product constraints and confirm each consumed interface against the repository.
2. Deliver the owned boundary and keep behavior scoped to the requirements above.
3. Prove the behavior using the applicable checks. Record evidence and any real path differences in the Log.

## Done when

- [x] The Log maps browser cases to the table and identifies production and database checks run in the release pass. [static]
- [x] Playwright reports passing headless tests and saves a trace on a failed retry. [e2e]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-02** — All seven Chromium cases passed on an isolated PostgreSQL database. Covers session reload and revocation, two-judge live stage updates, search and scoring, ordered revisions and privacy, ties and unlock, CSV and frozen setup, close/reopen and demo reset. The first pass exposed an internal setup DTO field and excess test sign-ins. Fixed the DTO projection and reused the test fixture session.

| Chromium case | Coverage |
| --- | --- |
| Session survives reload and sign-out revokes access | Sign-in, reload, sign-out and denied private dashboard request |
| Organizer moves the stage and both connected judges see it | Judge desk and organizer stage in three independent browser sessions |
| Finds own ballots, autosaves and submits all ten official criteria | Search, incomplete form, autosave recovery, confirmation, read-only state and final standings |
| Rejects stale revisions and keeps judge drafts separate | Concurrent revision rejection, draft privacy and token validation |
| Keeps first-place ties, masks peer scores and removes an unlocked team from the rankings | Private standings and real-time unlock/reranking |
| Previews and imports a setup CSV, then locks its roster and keeps the sole rubric | Setup changes, failed import, official rubric and frozen roster |
| Requires all ballots to close, then allows reopen and demo reset | Organizer actions, all-submissions requirement and protected demo reset |

The HTTP session test confirms signed-out and organizer requests cannot read standings. The PostgreSQL fixture test verifies scoped reset audit entries. The production smoke in spec 25 checks demo discovery and login are disabled.
