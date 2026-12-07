# r5 design brief — UX overhaul

**Product.** PitchRank runs live startup pitch competitions. Organizers set up an event (teams, 1–20 judges, criteria), run the stage and watch ballots arrive. Judges score each team 1–5 on every criterion, once.

**The one job.** At any moment, each screen answers "what do I do next" without reading.

**Screens.** Events · Setup checklist (new) · Control room · Teams · Judges · Criteria · Results (live and final) · Judge desk · Judge teams · Team brief · Scorecard · Leaderboard · Sign in. Each gets a loading skeleton shaped like itself.

**Brand: user-supplied, fixed.** The shipped palette (ink, grey, red, green, amber) and fonts (Geist, Cabinet Grotesk) from `apps/web/src/shared/styles/tokens.css`. No stage swaps them. The look evolves; it is not replaced (r4's new world was rejected).

**Stack.** React 19 + Vite + Tailwind v4 (`@theme` in CSS), shadcn-style primitives, Lucide icons. Prototypes are rebuilt as components; nothing here is pasted in.

**Must.** Remove the "Member details need review" badge and filter. Keep the scorecard layout (restyle only). Keep the judge "You still owe N ballots" warning. Fix loading: shell never unmounts, skeleton only on first load, one per page.

**Anti-goals.** A new colour world; generic dashboard cards; three stacked headers; repeated per-row warnings; skeletons that flash on every refresh.
