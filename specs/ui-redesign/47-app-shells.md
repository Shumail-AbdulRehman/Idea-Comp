# Spec 47 — Top-bar shells

**Status:** Not started
**Depends on:** Spec 44
**Model:** Standard — `claude-sonnet-5-5` · `gpt-6.2-sol` · `gemini-3.8-flash`
**Issue:** —
**Owns:** `../apps/web/src/shared/ui/shell.tsx`, `../apps/web/src/shared/ui/shell.css`, `../apps/web/src/shared/ui/shell.test.tsx`, `../apps/web/src/features/session/judge-frame.tsx`, `../apps/web/src/features/presentation/organizer-frame.tsx`, `../apps/web/src/features/presentation/organizer-frame.test.tsx`, `ui-redesign/inventory/47-app-shells.md`
**Reuses:** `../apps/web/src/shared/ui/badge.tsx`, `../design/r2/v3/index.html`, `DESIGN-SYSTEM.md#navigation`

## Goal

Replace the side rail with the approved top bar for both roles. The status chip tells the truth about the event.

## Scope

- **Judge shell**: brand mark, event name and edition, the tabs Desk (`/judge`), Teams (`/judge/teams`) and Leaderboard (`/judge/leaderboard`), the status chip, then the judge's name and seat. Sign-out moves into the name menu, or sits beside the name on phones.
- **Organizer shell**: the same bar with the tabs Control room (`/organizer`), Teams, Judges and Results (`/organizer/results`), and the label "Organizer".
- **Status chip** from the event status: `JUDGING` reads "Judging open" with the live dot, `COMPLETED` reads "Judging closed" in green, `SETUP` reads "Setting up" in neutral.
- A tab is current for its own route and for routes below it (a team brief keeps Teams current). Set `aria-current="page"`.
- Under 640 px the tabs move to their own row below the brand. Keep the skip link first.
- Keep the session guards in both frames working exactly as they do now.

## Explicit non-scope

- The `/judge/evaluations` redirect → spec 52.
- The Results route itself → spec 56.
- Page content → specs 48–56.

## Reuse first

- Use Badge for the chip and lucide icons only where the design shows them.

## Steps

1. Rebuild Shell and OrganizerShell. Pass the event status into both.
2. Update the frames to pass the status.
3. Write the tests.

## Done when

- [ ] `npm test -- apps/web/src/shared/ui/shell.test.tsx` passes. It checks the three judge tabs and no "My evaluations" tab, that Teams is current on a team brief, and each status chip text. [unit]
- [ ] `npm test -- apps/web/src/features/presentation/organizer-frame.test.tsx` passes. It checks the four organizer tabs, Results among them, and that a judge session is redirected away. [unit]
- [ ] `npm test` (whole unit suite) passes with 0 failures; count in the Log. [unit]
- [ ] `npm run typecheck` and `npm run lint` pass with 0 errors. [static]
- [ ] `npm run build` passes. [static]

