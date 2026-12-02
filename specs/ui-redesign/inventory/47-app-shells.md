# Spec 47 inventory

| Component | Path | API |
| --- | --- | --- |
| Judge shell | `apps/web/src/shared/ui/shell.tsx` | `Shell` receives the base path, event name, optional logo and edition, raw `CompetitionStatus`, judge name and seat, children, and sign-out callbacks. The name opens a native disclosure with sign-out. |
| Shared workspace shell | `apps/web/src/shared/ui/shell.tsx`, `apps/web/src/shared/ui/shell.css` | `WorkspaceShell` renders role-specific links, the status badge, identity, skip link and responsive content well. `ShellEvent` supports the prior display strings through `state`. RIXON 26 uses its approved Software entry subtitle when no edition is supplied. |
| Session frames | `apps/web/src/features/session/judge-frame.tsx`, `apps/web/src/features/presentation/organizer-frame.tsx` | `JudgeFrame` and `OrganizerFrame` guard role-specific routes. `OrganizerShell` wraps the shared workspace shell for organizer pages. |
