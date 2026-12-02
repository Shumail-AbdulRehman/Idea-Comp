# PitchRank design system

**Proposed direction:** Stage Desk. **Status:** approved 2026-12-02.

PitchRank is used while teams are actually presenting. The judge's first glance should answer which team is on stage, whether they still need to evaluate it, and where to score it. The next glance should answer how much work is left and who presents next.

See the [Stage Desk review](design/v3/review/index.html?direction=stage), the [Pitch Ledger alternative](design/v3/review/index.html?direction=ledger), and the [workspace audit and design rationale](design/v3/review/NOTES.md).

## Foundations

Use the preview's three token layers. Primitives hold raw values. Semantic aliases express intent and map to the planned shadcn theme roles. Component tokens such as `--control-size` and `--panel-radius` apply shared roles consistently.

| Semantic role | Primitive | Usage |
| --- | --- | --- |
| Canvas | Slate 50 `#F3F6FA` | App background, light row surfaces |
| Surface | White `#FFFFFF` | Content, controls, menus, dialog |
| Foreground | Navy 950 `#101D33` | Main text and permanent navigation rail |
| Muted foreground | Slate 600 `#53647B` | Secondary labels and descriptions |
| Border | Slate 200 `#DBE3EF` | Structural rules and group boundaries |
| Primary / hover | Blue 700 `#234FC2` / Blue 800 `#193C94` | Primary action on light surfaces, links and focus |
| Primary selection | Blue 100 `#E9EFFF` | Selected light rows or controls |
| Stage / stage inset | Stage 950 `#102444` / Stage 900 `#172F54` | Presenter panel, inset order marker and dark navigation selection |
| Stage text / stage focus | Stage 200 `#C6D8F6` / Blue 300 `#9AB8FF` | Stage metadata and focus on dark surfaces |
| Success surface / text | Mint 100 `#E2F5EB` / Mint 700 `#17634C` | Submitted ballot or an active judging session |
| Error surface / text | Red 50 `#FDECEC` / Red 800 `#932B34` | Invalid field, failure and destructive action |

Geist Variable is the shared font, with system sans as fallback. Use tabular figures for pitch order, scores, percentages, and times. Keep both labels and values readable.

| Role | Size / line height | Weight |
| --- | --- | --- |
| Presenter name | Fluid 33–51 px / 1.02 | 710 |
| Page title | Fluid 29–40 px / 1.12 | 720 |
| Section heading | 18 px / 1.3 | 690 |
| Body | 15 px / 1.45, 16 px for mobile inputs | 400 |
| UI control | 14 px / 1.4 | 650 |
| Metadata | 12–13 px / 1.4 | 400–650 |
| Numeric emphasis | 36 px / 1 | 660 |

Use a 4 px spacing scale with 4, 8, 12, 16, 20, 24, 32 and 40 px steps. Use 8–9 px control corners, 16 px content surfaces, and 13 px mobile panels with simple borders. Give open menus and dialogs their own elevation.

## Shell and composition

- **Sidebar and navigation.** Use a 224 px rail above 1120 px and 188 px from 821–1120 px. Show four judge destinations: Overview, Teams, My evaluations, Leaderboard. Use Presentation, Teams and Judges as the three organizer destinations. Show active text and fill, preserve deep links, and expose `aria-current="page"`. Keep the event name and judging state in the top bar.
- **Dashboard.** Order the page as the current pitch, personal progress beside up next, then recent submissions. The stage cue carries the presentation index. Its only primary action is the appropriate ballot action: **Evaluate team** or **View evaluation**. If no team is on stage, explain that the organizer will select one and offer **Browse teams**.
- **Responsive layout.** Below 821 px, replace the rail with compact navigation. At 620 px and below, stack the presenter, progress, schedule and submissions in that order. Keep the current action and count visible with the project title. Allow headings and project names to wrap. Demote secondary table metadata at phone widths while retaining it in the linked record. Preserve 44 px primary touch controls and avoid horizontal page scroll.

## Team profiles and organizer roster

- Open a team profile from either roster. Use the team name as the heading and the project title below it. Use a dark Stage Desk header with the project title, track, size, entry ID and evaluation action. Give the business brief and team reference direct section links. Organize the business details around problem and solution, customers and market, and revenue and competition. Put the team reference beside the brief on wide screens and below it on mobile.
- Place the available SAP IDs, emails, phone numbers and original member notes within the authenticated team profile. The editor groups workbook fields under Registration, Team members and Business model. Show one repeatable group of named fields per additional member, including clear inline validation. The organizer can review the original unstructured member text from imported records.
- Organize the roster around a prominent add action and a search by project, entry ID or track. Put judge IDs next to the person’s name in the organizer workspace. Present access changes separately from roster removal, with a confirmation for either action.

## Components and states

| Component | Rules |
| --- | --- |
| Buttons and links | One filled primary action in a region. Use quiet bordered actions and plain text links for supporting navigation. Use links for destinations and buttons for actions. Give hover a tone or border change, pressed a distinct response, and keyboard focus a 2 px outline with 3 px offset. During a write, keep the label descriptive and prevent duplicate submissions. If a button is disabled, put the reason next to it. |
| Panels and cards | Stage uses dark navy and clear display type. Operational content uses white surfaces with borders. Combine related information into one panel. Keep headings on a common grid and use rules to separate rows. |
| Tables | Use semantic headers. Put team name and project together, align numeric results right, and use explicit units and denominators. Distinguish dense ranks and ties with text. Group awaiting submissions separately from ranked teams. Show only the score fields permitted for that judge. |
| Badges | Use sentence case. “Submitted”, “Not started”, “Presenting now”, and “Provisional standings” have distinct meanings. Pair each colored state with text. Use an attached dot for an event or presenter state where useful. |
| Progress and charts | Use direct counts with every graphic. Draw one unlabeled segment per evaluation when there are up to 30 teams, and show the text breakdown adjacent. The progress count includes submitted ballots only. Use horizontal bars for ranked score comparisons with a common zero and full scale. Preserve numeric standings in a table. |
| Forms and scoring | Put visible labels above fields. Present five 44 px radio targets in a row with a shared legend, predictable arrow key navigation, and a local error for missing criteria. Show the running score and the number of criteria scored. Persist scores on final submission. Put the submit action beside the summary on desktop and after the criteria on mobile. |
| Confirmation dialog | Open from **Submit evaluation** only. State the team name, current total and submission finality. Offer **Keep editing** and **Submit evaluation**. Focus is trapped while open and returns to the initiating control on dismissal. After submit, show the saved read-only ballot and the next eligible team. |
| Feedback and recovery | Use skeletons only for loading that would otherwise jump. Keep a single polite live region for meaningful updates. Show connection or submission failures next to the affected work, with retry when available. Never announce every unmodified status or change focus when standings refresh. |
| Motion | Use restrained 120–180 ms transitions for user-triggered changes. Preserve instant state changes with reduced motion. Keep presentation status and data charts steady during reading. |
