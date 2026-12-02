# Spec 48 inventory — Sign-in screen

| Thing | Path | Notes |
| --- | --- | --- |
| Sign-in screen and states | `apps/web/src/features/session/sign-in.tsx` | Split event and credential layout, decorative pitch strip, password visibility, inline credential alert and labelled pending action. Reuses the existing session API and redirects by role. |
| Sign-in layout | `apps/web/src/features/session/session.css` | Feature-scoped styling with a stacked header band below 900 px. |
| Sign-in coverage | `apps/web/src/features/session/session.test.tsx` | Verifies the password toggle, both role redirects, invalid credentials, invalid input and pending submission. |
