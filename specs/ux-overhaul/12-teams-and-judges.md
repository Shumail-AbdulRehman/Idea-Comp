# Spec 12 — Teams and Judges pages

**Status:** Done
**Depends on:** Spec 08
**Model:** Heavy — `claude-opus-5-5` · `gpt-6.2-astra` · `gemini-4-carbon`
**Issue:** —
**Owns:** `../apps/web/src/features/organizer-setup/setup.tsx`, `../apps/web/src/features/organizer-setup/setup.css`, `../apps/web/src/features/organizer-setup/setup.test.tsx`, `../apps/web/src/features/organizer-setup/team-members.tsx`, `../apps/web/src/features/organizer-setup/team-registration-fields.tsx`, `../apps/web/src/features/organizer-setup/route.tsx`, `ux-overhaul/inventory/12-teams-and-judges.md`
**Reuses:** `../design/r5/v3/index.html`, `DESIGN-SYSTEM.md#tables-and-rows`, `../apps/web/src/shared/ui/drawer.tsx`, `../apps/web/src/shared/ui/menu.tsx`, `../apps/web/src/shared/ui/dialog.tsx`, `../apps/web/src/features/team-profile/team-profile.tsx`

## Goal

Decisions 2 and 5 on the organizer roster: Teams without the review warning and with a details drawer; Judges with owed counts, a row menu and one-time credentials (prototype `#/e/rixon27/teams`, `#/e/rixon27/judges`, `#/e/health/judges`).

## Scope

- **Split** `setup.tsx` (721 lines) into smaller files inside this folder (e.g. teams page, team drawer, judges page, roster import); list them in the inventory fragment. This spec owns every new file it creates here.
- **Teams:** page head with help by state (Judging: "You can still add or deactivate teams while judging"; Completed: read only), **Import CSV** (dialog: drop/choose file → existing preview → import) and **Add team** (drawer). Toolbar: Segmented All / Active / Inactive with counts, search (name, entry ID, track). Table: pitch chip, team + "entry · project", track, members, ballots "N/M" with bar (Judging only), status only for exceptions (On stage, Inactive; plain "Active" text otherwise), ⋯ menu (Edit, Activate/Deactivate, Delete with the "has submitted ballots" reason). Row click opens the **drawer**: profile summary, the existing edit form (registration, members, business model, pitch order), footer Deactivate / Cancel / Save. Read only when Completed.
- **Remove** the "Member details need review" badge, the "Needs review N" filter and `needsMemberReview` from the UI; keep original member notes visible inside the drawer.
- **Judges:** head "Judges", help "N of 20 judges. Sign-in IDs only work for <event>.", **Add judge**. Table: initials avatar, name, "Owes N" (Judging) or "Up to date", masked sign-in ID with copy (toast "Copied"), ballots bar "N/M", Active / Paused badge, ⋯ menu: Rename, Reset password (dialog, ≥12 characters), Pause/Resume sign-in ("Scores are kept"), Regenerate sign-in ID, Remove (disabled with reason when submitted ballots exist). **Add judge** dialog → success state "Share these with <name>" showing ID and password once, Copy both. Empty state "0 / 20 · No judges yet · Add the first judge". No per-row "Submitted ballots prevent removal" text, no "Sign-in enabled" badges.
- Both routes use `PageState` with `teams` / `judges` skeletons.

## Explicit non-scope

- Criteria page → spec 13. Team brief for judges → spec 17.

## Reuse first

- Existing setup API calls and `setupSchema` (submitted counts per judge); `TeamProfileSummary`; registration and member field components; `judgeChanges` for rename/password/pause/regenerate.

## Steps

1. Split the file without behaviour change; run its tests.
2. Teams page + drawer; remove the warning.
3. Judges page + menus + credentials. Visual check per AGENT-GUIDE rule 7 (prototype route given above); findings table in the Log.

## Done when

- [x] `npm test -- apps/web/src/features/organizer-setup/setup.test.tsx` passes: no "need review" text or filter anywhere; row click opens the drawer and Save sends the edit; Delete disabled with its reason for a scored team; judge menu shows Remove disabled with its reason after a submission; Add judge shows ID and password once; Reset password rejects under 12 characters; empty judges state renders. [unit]
- [x] `setup.tsx` is under 300 lines after the split. [static]
- [x] `npm test -- --maxWorkers=2` passes with 0 failures; count in the Log. [unit]
- [x] `npm run typecheck` and `npm run lint` pass. [static]
- [x] `npm run build` passes. [static]

## Log

- **2026-12-08** — The behavior-preserving split passed 26/26 before the UI changes. Final focused suite 24/24 and full suite 378/378. setup.tsx is 144 lines. Typecheck, lint and build passed.

| Finding | Fix |
| --- | --- |
| Desktop cell padding squeezed the team name on the phone. | The stacked rows now use dedicated cell padding and keep the team name, pitch and actions available. |
| Team edits and legacy member notes previously lived in separate views. | The roster opens a drawer with details and the edit form. The original import notes remain inside it. |
| Removal restrictions were shown on every affected judge row. | The row menu now exposes the reason when the action is relevant. |
| The approved prototype offers CSV import during judging. | The existing import endpoint allows Setup only. The page retains that rule. |
| Teams, Judges, empty Judges and the team drawer needed verification. | Compared three viewport sizes for each view with the gallery. The captures in output/ux-overhaul/12/ have no horizontal page overflow. |

- **2026-12-08** — Spec 20 found that entering edit mode could submit the original values and close the team drawer. The Edit button becomes Save during the same click. The edit handler now cancels the original button activation before switching modes. Browser flow 07 checks that exactly one PATCH carries the edited title after Save.
