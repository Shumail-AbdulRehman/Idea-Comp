# Spec 33 — Browser suite

**Status:** Done
**Depends on:** Spec 28, Spec 31, Spec 32
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../e2e/`, `../playwright.config.ts`
**Reuses:** `../playwright.config.ts`, `../apps/api/src/app/start.ts`, `../apps/web/src/features/dashboard-live/route.tsx`, `../apps/web/src/features/leaderboard/route.tsx`, `../apps/web/src/features/session/sign-in.tsx`, `../apps/web/src/features/evaluation/evaluation.tsx`, `../packages/contracts/src/ballot.ts`, `../apps/web/src/features/organizer-setup/team-members.tsx` (spec 32), `../apps/web/src/features/team-profile/team-profile.tsx` (spec 32)

## Goal

Verify the changed organizer and judge workflows together.

## Scope

- Create fixtures in a disposable database separate from the active app. Use the real sign-in and set-up flows for user actions.
- Verify each flow below against the browser and add direct API assertions where an absence or permission rule cannot be established by the interface alone.

| Flow | Specs | Evidence |
| --- | --- | --- |
| Credential-only sign-in | 27, 29 | Organizer email and judge ID sign-in with individual passwords. Demo entry, login and reset routes are unavailable. |
| Judge and team roster operations | 30 | Organizer adds or removes records during Setup, generated judge IDs are distinct, and membership is locked after start. |
| Judge access | 30 | Disabling revokes access and keeps submitted results and the panel denominator, re-enabling restores sign-in |
| Team profiles | 32 | Multiple member rows survive reload. Both roles see the project and names. Contact data appears only in the organizer response and view. |
| Stage and standings | 27, 28 | An organizer stage change appears for a signed-in judge through HTTP refresh |
| Final evaluation | 31 | Checking scores sends no write. Confirmation commits once. Subsequent writes or unlock requests cannot change the ballot. |

## Explicit non-scope

- Final clean verification and documentation → spec 34.

## Reuse first

- Reuse the Playwright harness with a disposable database and test-only data.

## Steps

1. Run PostgreSQL migrations against the disposable browser database and provision fixture accounts.
2. Exercise the flow table with separate organizer and judge sessions.
3. Run the browser suite and record the actual command and results.

## Done when

- [x] Chromium reports all updated workflows passing. [e2e]
- [x] Typecheck and lint pass. [static]
- [x] The production build passes. [static]

## Log

- **2026-12-02** — All nine Chromium flows passed from the clean checkout against a fresh disposable PostgreSQL database. Covered credentials, two-session HTTP refresh, final-only scoring, concurrent writes, judge access without standings changes, team creation/profile/removal, judge replacement and roster locks, CSV, and close/reopen.
