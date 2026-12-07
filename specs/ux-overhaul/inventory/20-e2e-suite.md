# 20 — UX overhaul browser suite

- `e2e/ux-overhaul.spec.ts` covers 15 setup, navigation, loading, reconnect, judging, roster, results and viewport scenarios.
- `e2e/fixtures.ts` provides shared event-menu and roster-dialog interactions. The suite runs in one Chromium worker against the disposable PostgreSQL fixture.
- Existing browser tests use the approved screens and keep the authorization, lifecycle and scoring assertions. Captures are under `output/ux-overhaul/20/`.
