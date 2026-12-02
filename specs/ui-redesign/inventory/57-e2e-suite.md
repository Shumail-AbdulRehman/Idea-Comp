# Spec 57 inventory

| Thing | Path | Notes |
| --- | --- | --- |
| Redesign browser coverage | `e2e/redesign.spec.ts` | Eleven flows covering judge and organizer interactions, keyboard scoring, local picks, standings privacy, lifecycle, Results, and responsive layout. |
| Existing browser coverage | `e2e/judging.spec.ts`, `e2e/organizer.spec.ts` | Preserves workflow and authorization assertions using redesigned controls and navigation. |
| Browser fixture helpers | `e2e/fixtures.ts` | Signs in through the redesigned form and checks for document overflow while taking the required viewport captures. Reuses the guarded disposable database and official rubric seed. |
| Browser artifacts | `playwright.config.ts`, `output/ui-redesign/e2e-layouts/` | Chromium uses an isolated runner output directory with video, traces and automatic screenshots disabled. Explicit PNGs cover the ten redesign screens at 1440 × 900, 1024 × 768 and 390 × 844. |
