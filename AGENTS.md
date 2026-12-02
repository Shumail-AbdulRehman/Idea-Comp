# Agent instructions

<!-- BEGIN plan-project (npx github:mplus-s/plan-project) -->

## Planning a project or feature

When asked to plan, spec out, break down, or scope work before implementing —
a new project, a feature on an existing codebase, or a refactor too big for one
sitting — follow the procedure in `.ai/plan-project/SKILL.md`. Read it in full first.

It produces `specs/`: four steering docs, a progress tracker, an index, and
many small dependency-ordered spec files, each sized so a fresh session with no
context can finish one unit and prove it with unit tests — shaped so many of
them run in parallel. A UI project is designed first (gpt-taste → animate →
impeccable, into `design/v1–v3`), and research is saved to `docs/`. Key
rules: ground every claim against the real tree; one boundary per spec (40–130
lines); depend only on what you consume; `Explicit non-scope` is mandatory and
names its target spec; `Done when` is binary and tiered (`[static]`
`[unit]`; `[e2e]` only in the one e2e spec, `[suite]` only in the final
verification pass); specs state intent, never code.

Validate before handing over:
`python3 .ai/plan-project/scripts/validate-specs.py <project>/specs`

Not for a one-file fix or a bug — say so and just do the work.

<!-- END plan-project -->

## PitchRank design and implementation workflow

PitchRank is a real-time competition judging and evaluation platform. Approach
its interface as a senior product designer before acting as a frontend
developer. Use these skills:

- `$ui-ux-pro-max`
- `$frontend-design`

Do not start by writing React components.

### Phase 1 — Design research

Inspect the existing project before proposing changes:

- `package.json`
- Existing routes
- Component architecture
- Tailwind configuration
- shadcn/ui components
- Existing CSS and design tokens
- Typography and icon libraries

Understand the existing architecture and record any pieces that are absent.

### Phase 2 — Visual direction

Develop two distinct visual directions for PitchRank. This is a professional
platform for live startup pitching competitions. Judges need to evaluate teams
quickly and monitor competition rankings.

The interface should communicate professionalism, reliability, clarity,
precision, modern technology, and premium product quality. Use professional
event management and enterprise evaluation platforms as the quality bar. Avoid
generic dashboard templates.

### Phase 3 — Design system

Select the strongest direction and create a reusable `DESIGN.md` that defines
the following across every page:

- Color palette
- Typography
- Spacing
- Layout
- Sidebar
- Navigation
- Buttons
- Tables
- Cards
- Badges
- Forms
- Modals
- Responsive behavior
- Interaction states

### Phase 4 — Design review

Present the proposed visual direction and explain the reasoning behind the
design decisions. Wait for the user's approval before implementing the
interface.

### Phase 5 — Implementation

After approval, implement one page at a time, starting with the Judge Dashboard.
Use realistic demonstration data. Focus on visual hierarchy, spacing, typography,
proportions, and usability.

### Phase 6 — Visual QA

Run the application locally and inspect the rendered interface using Playwright
or an available browser tool. Capture screenshots at these viewport sizes:

- 1440 × 900
- 1024 × 768
- 390 × 844

Look for poor spacing, inconsistent typography, weak visual hierarchy, generic
layouts, unbalanced proportions, unnecessary visual elements, inconsistent
components, and responsive problems. Fix the problems and repeat the visual
inspection.

Compilation alone does not complete the task. The final interface should look
like a carefully designed commercial SaaS product.
