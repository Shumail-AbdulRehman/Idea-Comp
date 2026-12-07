# Spec 07 inventory

- `SignIn` uses a two-panel stage and credential layout that stacks on small screens.
- The identifier, password reveal, pending state, errors, and role redirects use the existing session API and form logic.
- `session.css` scopes the refreshed sign-in layout through `.pr-signin-entry` so the event-ended view keeps its layout.
