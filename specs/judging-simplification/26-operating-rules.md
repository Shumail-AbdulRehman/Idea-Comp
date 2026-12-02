# Spec 26 — Operating rules

**Status:** Done
**Depends on:** —
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** —
**Reuses:** `../ARCHITECTURE.md`, `../DESIGN-SYSTEM.md`

## Goal

Record the operating rules for the smaller judging workflow.

## Scope

- Use the existing React, TanStack Query, Express, PostgreSQL and Prisma stack. Refresh via short HTTP reads while the tab is visible.
- Authenticate organizers with email and password. Create judges with a name and password. Generate a unique random sign-in ID for each judge and assign one of three seats automatically.
- Allow the organizer to add and remove judges and teams in Setup. Freeze the roster, order and assignments on start. Allow organizers to disable or re-enable sign-in independently of the frozen panel and scores.
- Show team and member names to assigned judges. Show member SAP IDs and emails to organizers. Use project titles as the pitch reference.
- Treat each submitted evaluation as final. Keep unsubmitted choices in the open form only. Preserve submitted results through a lifecycle reopen and require every submission before closing.
- Provision new events with empty rosters. Keep test fixtures isolated and leave old stored demo records untouched in their existing database.

## Explicit non-scope

- Implementation of those policies → specs 27–32.

## Reuse first

- Keep the approved Stage Desk tokens, component patterns and existing Vitest and Chromium harness.

## Steps

1. Compare the revised workflow with the existing authentication, judging, roster and profile boundaries.
2. Record the decisions in the architecture. Use the approved Stage Desk as the shared visual reference.

## Done when

- [x] Record the account, HTTP, roster, profile, data and ballot rules in the revision steering docs. [static]

## Log

- **2026-12-02** — Recorded the requested policy revision using the approved Stage Desk design and existing stack.
- **2026-12-02** — Added independent account access, structured team profiles, final-only score submission and empty event provisioning.
- **2026-12-02** — Adopted generated judge IDs. Organizer sign-in continues to use email. Existing real judges receive IDs and keep their passwords.
