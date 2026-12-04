# Multi-event — validator output (2026-12-04)

```
Validating /home/shumail/idea-comp/specs/multi-event  (22 specs)

Parallel schedule  (7 waves · widest 9 · 22 specs)
  W0  59
  W1  60 61 62 70
  W2  63 71 77
  W3  64 65 66 67 68 72 73 74 78
  W4  69 75 76
  W5  79
  W6  80

59-multi-event-decisions.md
  WARN   Status is 'Done' but no GitHub issue is recorded

60-event-data-model.md
  WARN   creates '../apps/api/prisma/schema.prisma' but no other spec mentions it — check it is not an endpoint or component with zero callers

69-retire-event-slug.md
  WARN   creates '../.env.example' but no other spec mentions it — check it is not an endpoint or component with zero callers

70-shell-and-primitives.md
  WARN   creates '../apps/web/src/shared/ui/shell.css' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/shared/ui/ui.css' but no other spec mentions it — check it is not an endpoint or component with zero callers

72-events-screen.md
  WARN   creates '../apps/web/src/features/events/events.css' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/features/events/events.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers

73-criteria-screen.md
  WARN   creates '../apps/web/src/features/criteria/criteria.css' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/features/criteria/criteria.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers

74-control-room-current-event.md
  WARN   creates '../apps/web/src/features/presentation/presentation.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers

75-organizer-rosters-per-event.md
  WARN   creates '../apps/web/src/features/organizer-setup/setup.css' but no other spec mentions it — check it is not an endpoint or component with zero callers

76-results-and-past-events.md
  WARN   creates '../apps/web/src/features/results/results.css' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/features/results/results.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers

77-scorecard-scale.md
  WARN   creates '../apps/web/src/features/evaluation/evaluation.css' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/features/evaluation/evaluation.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers

78-judge-event-closed.md
  WARN   creates '../apps/web/src/features/session/event-closed.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/features/session/judge-frame.tsx' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../apps/web/src/features/session/session.css' but no other spec mentions it — check it is not an endpoint or component with zero callers

79-e2e-suite.md
  WARN   creates '../e2e/data.ts' but no other spec mentions it — check it is not an endpoint or component with zero callers
  WARN   creates '../e2e/fixtures.ts' but no other spec mentions it — check it is not an endpoint or component with zero callers

80-verification-pass.md
  WARN   creates 'multi-event/PROGRESS.md' but no other spec mentions it — check it is not an endpoint or component with zero callers

22 specs · 0 error(s) · 21 warning(s)
Warnings are not blocking — justify each one in README.md under 'Known gaps', or fix it.
```

All 21 warnings are justified in `specs/multi-event/README.md#known-gaps`.
