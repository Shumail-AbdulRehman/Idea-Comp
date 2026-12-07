# 10 — Setup checklist

- `features/event-setup/setup-checklist.tsx` renders the five steps and readiness facts. It reuses the roster and criteria queries for the real pitch range and point total.
- The event root uses the event summary to choose Setup, Control room or Results. The root owns presenter and lifecycle requests and refreshes the event summary after a lifecycle change.
