# Shared application shell

- `WorkspaceShell` renders the common sticky brand/event/account bar, optional tab row and focusable main content. Organizer and judge callers supply their base route and identity.
- `switcher` accepts `label`, optional `context`, `live`, and organizer `events` (`name`, `edition`, `stage`, `current`, `href`) with `allEventsHref`. Without that href the pill is static.
- `ShellTab` takes `label`, `href`, optional `count`, `live` and `nested`. The longest matching nested tab wins after exact matches.
- `lifecycle` takes a competition status. `ShellFreshness` takes live or reconnecting with elapsed seconds.
- `AccountMenu` uses the shared menu and keeps the existing sign-out callback, pending guard and inline error. `Shell` is the judge convenience entry point.
