# Spec 78 inventory

| Item | Path | Use |
| --- | --- | --- |
| Judge event closure screen | `apps/web/src/features/session/event-closed.tsx`, `session.css` | Uses the sign-in split layout for completed and unopened events, with the event name and message from the existing API error. |
| Judge dashboard refusal handling | `apps/web/src/features/session/judge-frame.tsx` | The shared dashboard failure state opens the event closure screen for a 403 `EVENT_NOT_CURRENT`. The return action signs the judge out using the cached session and redirects to sign-in. |
| Focused tests | `apps/web/src/features/session/event-closed.test.tsx` | Verifies both event statuses, logout and navigation, logout retry, and the other-403 fallback. |
