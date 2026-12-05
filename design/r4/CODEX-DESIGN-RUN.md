# Codex run brief: design r4 (v1 → v2 → v3)

You are the designer for this run. Produce the three-stage prototype described in `design/r4/brief.md`. Work without stopping to ask. Do **not** touch app code (`apps/`, `packages/`, `e2e/`), specs, or other design folders.

Read first: `AGENTS.md` (PitchRank design workflow), `design/r4/brief.md`, then look at the current app screenshots in `output/nav-redesign/86/` and at `design/r3/v3/index.html` — that is the look the user rejected as generic.

## Stages (the skills are files; read each SKILL.md in full and follow it, including its own reference files)

| Stage | Skill file | Output |
| --- | --- | --- |
| v1 | `/home/shumail/.claude/skills/plan-project/companions/gpt-taste/SKILL.md` | `design/r4/v1/` — static prototype, every screen in the brief reachable (one `index.html` with a screen/state switcher is fine), plus `v1/NOTES.md`: direction in two sentences, type and colour choices with one line of why |
| v2 | `/home/shumail/.claude/skills/plan-project/companions/animate/SKILL.md` | copy v1 → `design/r4/v2/` unchanged, then add motion on v2 only; `v2/NOTES.md` motion table (element, trigger, property, duration, easing, reduced-motion fallback) |
| v3 | `/home/shumail/.claude/skills/plan-project/companions/impeccable/SKILL.md` | copy v2 → `design/r4/v3/` unchanged, then critique + polish v3 only; `v3/NOTES.md`: what changed and the audit findings fixed or left. If impeccable writes PRODUCT.md / DESIGN.md, put them inside `design/r4/v3/` |

Never edit `v1/` after stage 1 or `v2/` after stage 2. Prototypes open from disk (CDN links fine, no build step).

## Quality bar (the user's priority)

- Events is the primary, unmistakable navigation. Not everything centered; not stacks of identical cards; no generic SaaS template look. Creative but professional — it decides competition results.
- Judge panels of 1–20: show the 1-, 7- and 14-judge Control room states and the 0- and 7-judge Judges states named in the brief.
- Check your work visually: serve `design/r4` with `python3 -m http.server 8768 --bind 127.0.0.1` and take screenshots with Playwright using `/usr/bin/google-chrome` (`PLAYWRIGHT_CHROMIUM_EXECUTABLE`) at 1440×900, 1024×768 and 390×844 into `output/judge-panels/design/<stage>/`. Look at them and fix what is wrong before moving on.

## Model, effort, machine

Only **gpt-6.2-sol**, effort **high**, no sub-agents. The user's PC must stay responsive: one browser at a time, close it when done. **Do not use git.**

## When finished

Update the table in `design/r4/README.md` (v1–v3 Done, Approval Pending) and write `docs/planning/judge-panels/design-run-report.md`: the direction, how it answers each anti-goal, screen list, screenshot folders.
