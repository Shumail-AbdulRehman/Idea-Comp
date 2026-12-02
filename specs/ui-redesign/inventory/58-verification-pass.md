# Spec 58 verification record

## Clean install and acceptance checks

- In-place `npm_config_logs_max=0 npm ci --offline --no-audit --no-fund` exited 0 and added 490 locked packages in 9 seconds.
- Re-ran the named redesign unit and component checks plus the existing ranking and session/standings checks after the clean install. All 115 tests passed across 19 files. All 64 acceptance boxes in specs 43–57 are marked complete.
- The release suite counts and build and static gate results are recorded in the [spec 58 log](../58-verification-pass.md).

## Source audit

- Checked 68 files under `apps/web/src`, including 13 stylesheets, for hexadecimal colors, color functions and CSS named colors. All literal colors are in the approved palette in `tokens.css`.
- Verified that the 30 removed aliases had zero stylesheet references. The remaining 13 are read by `apps/web/src/shared/styles/globals.css`: `--stage-950`, `--blue-300`, `--primary`, `--sidebar-bg`, `--sidebar-text`, `--sidebar-current`, `--panel-radius`, `--button-radius`, `--muted`, `--error-text`, `--rail`, `--region` and `--pad`.
- `Button`, `Badge`, `Segmented` and `Toast` each have a single shared implementation and stylesheet. Screen-local controls include the password reveal and criteria navigation. The stage displays have no pitch clock. The desk retains local timestamps for submitted ballots.

## Visual review

Compared the live application with the approved v3 prototype in Chromium at 1440 × 900, 1024 × 768 and 390 × 844. Used the self-hosted Cabinet Grotesk font for the prototype comparison. The application passed document-width checks in every captured state. Its phone run-of-show and wide tables scroll within their own regions.

| Captures | States reviewed | PNGs |
| --- | --- | ---: |
| `output/ui-redesign/spec-47/` | Judge and organizer shells, including the setup, open and closed statuses | 12 |
| `output/ui-redesign/spec-48/` | Sign-in and invalid credentials | 6 |
| `output/ui-redesign/spec-49/` | On stage and stage clear | 6 |
| `output/ui-redesign/spec-50/` | Empty, partially scored, confirmation and submitted ballot | 12 |
| `output/ui-redesign/spec-51/` | All and awaiting standings, plus the expanded phone score disclosure | 7 |
| `output/ui-redesign/spec-52/` | All, Scored, To score and empty search | 12 |
| `output/ui-redesign/spec-53/` | Live and scored team briefs | 6 |
| `output/ui-redesign/spec-54/` | Live, jump, ready, close confirmation, setup and closed | 18 |
| `output/ui-redesign/spec-55/` | Teams and Judges in setup and while locked, organizer brief, and add, edit, import, password reset and access dialogs | 33 |
| `output/ui-redesign/spec-56/` | Final and waiting Results | 6 |
| `output/ui-redesign/prototype/` | All 15 reviewed v3 screens and variants, plus the scorecard confirmation | 48 |

The application captures total 118 PNGs. The phone scorecard now keeps its Desk link visible with a 48 px target and returns to the judge workspace when selected. The organizer team editor heading now fits a single line at 390 px, with its 48 px close control intact. Repeated the three-size captures for those screens after the CSS fixes.

The sign-in title uses the specified 64 px display type and a neutral decorative pitch strip. The phone shell keeps the signed-in identity visible. The scorecard uses the official criterion labels, and its submitted example uses an existing Medrel ballot. The live Desk brings the active pitch into view on phones.

When the stage is clear, the dashboard API supplies the upcoming list and no historical pitch marker. The missed-ballot markings and owed card shown in that preview state disappear until a presenter is available. The organizer Teams screen uses live registration fields and real roster locks. Judge IDs appear masked, and per-judge ballot counts belong to the control room. Final Results uses the API's ranked and ballot data and omits the prototype's sample closing time.
