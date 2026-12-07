# Shared overlays

- `Menu` accepts `trigger`, optional `triggerProps`, `align` and `items` (`id`, `label`, `onSelect`, optional `disabledReason`, `danger`, `separator`). Disabled reasons are visible and announced as descriptions.
- `Dialog` accepts `title`, body children, optional `actions`, `open` and `pending`, and `onClose`. It uses the native modal dialog API.
- `Drawer` accepts the same props plus optional `chip` and `meta`.
- `Toast` keeps `message` and optional `onDismiss`. It exits after 2.05 s and dismisses at 2.2 s.
