# Design system — UX overhaul (r5)

Source: design/r5/v3 (approved 2026-12-07). Prototype: [`../../design/r5/v3/index.html`](../../design/r5/v3/index.html); every page at a glance: [`../../design/r5/gallery.html`](../../design/r5/gallery.html). Transcribed from `design/r5/v3/style.css`, `design/r5/v3/motion.css` and `design/r5/v2/NOTES.md`.

**This is a closed list.** A token not named here does not exist. Raw colour values are written only here and in `apps/web/src/shared/styles/tokens.css`. The look is the shipped one: palette and fonts are unchanged; this set adds layout, motion and three roles.

## Tokens

### Palette (unchanged, already in tokens.css)

| Token | Value | Token | Value |
| --- | --- | --- | --- |
| `--ink-950` | #0C1220 | `--gray-50` | #F5F6F8 |
| `--ink-900` | #141B2B | `--gray-100` | #ECEEF2 |
| `--ink-800` | #1E2738 | `--gray-200` | #E1E4EA |
| `--ink-700` | #2C374C | `--gray-300` | #CBD0D9 |
| `--ink-300` | #A9B3C6 | `--gray-500` | #5F687B |
| `--ink-200` | #CBD2DF | `--gray-600` | #4D5669 |
| `--white` | #FFFFFF | `--blue-500` | #3B6FF5 |
| `--red-500` / `--red-700` / `--red-50` | #E5484D / #B42318 / #FDEDEC | `--green-600` / `--green-700` / `--green-50` | #1D8A5A / #13694A / #E5F4EC |
| `--amber-400` / `--amber-700` / `--amber-50` | #E9A23B / #9A5B06 / #FCF0DC | | |

### Roles (existing, keep)

`--canvas` `--surface` `--sunken` `--text` `--text-2` `--text-3` `--line` `--line-strong` `--stage` `--stage-2` `--stage-text` `--live` `--live-ink` `--live-bg` `--ok` `--ok-ink` `--ok-bg` `--warn` `--warn-ink` `--warn-bg` `--focus`, fonts `--font-ui` (Geist) and `--font-display` (Cabinet Grotesk 800), radii `--r-sm` 6px `--r-md` 10px `--r-lg` 16px, `--control` 40px, `--target` 48px, `--shadow-pop`, `--ease-out`, `--ease-in-out`.

### New in this set (spec 01 adds them)

| Token | Value | Use |
| --- | --- | --- |
| `--stage-3` | `var(--ink-700)` | Borders and chips on the stage panel; skeleton bones on the stage side panel |
| `--live-on-dark` | `color-mix(in srgb, var(--live) 40%, var(--white))` | "On stage" pill text on the dark stage |
| `--page-max` | 1280px | Content width (bar rows and pages) |
| `--gutter` | `clamp(16px, 3vw, 40px)` | Page side padding |
| `--gap` | 20px (14px ≤640px) | Space between page blocks |
| `--pad` | 20px (16px ≤640px) | Panel inner padding |
| `--bar-h` | 60px (56px ≤640px) | Top bar row height |
| `--tabs-h` | 48px | Tab row height |
| `--ease-drawer` | cubic-bezier(0.32, 0.72, 0, 1) | Drawer entrance |
| `--dur-press` / `--dur-hover` / `--dur-pop` / `--dur-modal` / `--dur-drawer` / `--dur-content` / `--dur-stage` | 120 / 150 / 160 / 200 / 280 / 180 / 260 ms | See Motion |

Legacy layout tokens `--rail`, `--region`, `--pad` (24px) are replaced; `--pad` keeps its name with the new value.

## Type

| Role | Size / weight / tracking |
| --- | --- |
| Page title (h1) | clamp(26px, 2.6vw, 34px) / 720 / −0.04em, balanced wrap |
| Stage name | `--font-display`, clamp(38px, 5vw, 60px); pitch number before it at .55em in `--ink-300` |
| Big numbers (ballot tally, podium, score total, readiness) | `--font-display` 44–64px |
| Panel heading | 16px / 680 / −0.02em |
| Body | 15px / 400 / 1.5, tabular numerals everywhere |
| Meta, captions | 12–13px, `--text-3` |
| Login IDs | system monospace 13px / 600 (codes only) |

## Layout

- Pages sit in `--page-max` with `--gutter` sides, 28px top, 56px bottom; blocks separated by `--gap`.
- Page head: h1 + one help line on the left, actions on the right aligned to the bottom of the head; on phones actions wrap under.
- Two-column pages: 1.55fr / 1fr (control room, setup); equal columns on the judge desk. One column ≤900px.

## Top bar and tabs

- **One bar** for both roles, sticky, white, bottom rule: logo (ink mark with a red third bar) · 1px divider · **event switcher** · account menu on the right.
- **Event switcher** (organizer): button with event name, a small context word (Current event · Not current · Read only, or "N events" on Events) and a chevron; opens a menu listing every event with its stage badge, then "All events". Judge: the same pill, not a menu (one event).
- **Tab row** under the bar: tabs with counts (Teams, Judges, Criteria); the active tab has a 2px ink underline; Control room carries a red live dot. Right side: the **lifecycle track** (Setup — Judging — Closed; done = grey dot, now = ink dot, red when judging; hidden ≤1120px) and the **freshness mark** ("Live · updated just now" with a green dot; "Reconnecting · last update N s ago" with an amber dot when the last refetch failed; hidden ≤640px).
- Tabs by event state: Setup → **Setup**, Teams, Judges, Criteria. Judging → **Control room**, Teams, Judges, Criteria, Results. Closed → **Results**, Teams, Judges, Criteria. Judge → Desk, Teams (with "N owed" count), Leaderboard.
- No breadcrumb, no event header block, no page title that repeats the tab.

## Stage panel

Dark `--stage` panel, radius `--r-lg`. Left: stage name (pitch number + team), then a status row: "On stage" pill (`--live-on-dark` text on a 18% live tint, pulsing dot), project, "Pitch N of M". Right side panel `--stage-2`: label, next team chip + name, one red primary (`btn-live`), secondary dark buttons (Previous, Jump to…, ⋯ with Clear stage). Judge desk: right side has "Score <team>" red primary and "Read the team brief". Stacks on ≤900px. No eyebrow text above the name.

## Run of show

One block per team in pitch order, equal columns, 54px tall (44px phone, 36px columns, scrolls sideways, labels hidden). Block shows pitch number and a short label. States: all ballots in / scored by me = ink fill; ballots missing / owed = amber fill to the fraction in (`--warn` at 55%); on stage = 2px `--live` border on `--live-bg`; not pitched = white; inactive = grey diagonal stripes. Legend underneath. Blocks link to the team (organizer: Teams; judge: brief).

## Tables and rows

Panel with header row (12px `--text-3`), 12px cell padding, row rules `--line`, numbers right-aligned. Pitch numbers in a grey chip (`01`). Title cells: name 650 + one meta line. Clickable rows highlight `--gray-50`. On phones tables become stacked rows (secondary cells hidden). Progress = 6px track, ink fill (ink always means submitted; green is only "done" in Setup).

## Badges

24px pill, sentence case, colour always paired with text: live (red, dot), ok (green), warn (amber), neutral (grey), dark (ink). Plain active rows get no badge — only exceptions (On stage, Inactive, Paused, Owed, Next step, Done).

## Buttons

`--control` 40px; large 48px. Primary ink; live red (one per screen: the stage action or Score); secondary bordered; ghost; on-dark. Disabled grey with the reason written next to it, never only a tooltip. Icon-only buttons have labels.

## Drawer and dialogs

Drawer: right side, width min(520px, 100%), header (chip, title, meta, close), scrolling body, footer actions (destructive/secondary left, primary right). Used for team details/edit and Add team. Modal: centred, 460px, for confirmations, New event, Add judge, credentials (shown once), Reset password, Jump to, Import CSV, Submit review. Scrim `rgb(12 18 32 / 36%)` → written as `color-mix(in srgb, var(--ink-950) 36%, transparent)`.

## Skeletons

Each page has its own skeleton shaped like it (see the `SK` map in `design/r5/v3/app.js`): events, setup, control, teams, judges, criteria, results, desk, jteams, brief, score, board. Bones `--gray-200`, dark bones `--stage-2` (on the stage side panel `--stage-3`), radius matches the real element. Rules:

1. The top bar and tab row never unmount while moving between pages of one role.
2. A skeleton appears only on a page's first load, and only if data takes longer than 200 ms.
3. Refetches (every 4 s, on focus, on reconnect) never show a skeleton or spinner; values update in place.
4. Content replacing a skeleton fades in (opacity, `--dur-content`). Bones keep the real layout's sizes so nothing shifts.
5. The content region carries `aria-busy="true"` and one polite label while loading.

## Motion

| Element | Trigger | Property | Duration | Easing | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| Buttons, picks, segmented | press | scale .97 (not on touch) | `--dur-press` | ease | none |
| Interactive colours | hover | background, border, color | `--dur-hover` | ease | instant |
| Page content | skeleton → loaded | opacity | `--dur-content` | `--ease-out` | instant |
| Skeleton bones | loading | shimmer translateX | 1.4 s loop | linear | static |
| Menus | open / close | opacity + scale .97 + translateY −4px from trigger / instant | `--dur-pop` | `--ease-out` | instant |
| Modal, scrim | open | opacity + scale .97 / opacity | `--dur-modal` | `--ease-out` / ease | instant |
| Drawer | open | translateX 100% → 0 | `--dur-drawer` | `--ease-drawer` | instant |
| On-stage dot, Control room tab dot | always | ring scale .5 → 1.6, fade | 2 s loop | `--ease-out` | hidden |
| Stage name, next team | stage changes | opacity + translateY 8px | `--dur-stage` | `--ease-out` | instant |
| Run-of-show fill, progress bars | value changes | height / width | 400 ms | `--ease-out` | instant |
| Matrix cell | ballot arrives | background, border | 300 ms | ease | instant |
| Toast | show / hide | opacity + translateY 12px | 200 / 150 ms | `--ease-out` / ease | instant |

Never animate tab switches, filters, scoring keys or the highlighted criterion. Never `ease-in`, never `scale(0)`.

## States

- **Empty:** centred panel, big `--gray-300` number (e.g. "0 / 20"), one sentence, one primary action.
- **Locked:** one note at the top of the page (lock icon) instead of per-row messages.
- **Offline:** freshness mark turns amber; Control room and Desk show one warn note ("Connection lost. Showing data from N seconds ago…").
- **Error on write:** message next to the control, with the recovery.
- **Browser surfaces:** `::selection` ink on white text, thin scrollbars `--gray-300`, caret `--ink-950`, focus ring 2px `--focus` offset 2px.

## Responsive

Breakpoints 1120 (lifecycle track hides, brief TOC hides), 900 (single column, stage stacks, podium stacks), 640 (phone: brand word, switcher context and account name hide; tables stack; run-of-show scrolls; scorecard summary collapses and total + Submit dock at the bottom). Touch targets ≥44px. No sideways page scroll at 390px.
