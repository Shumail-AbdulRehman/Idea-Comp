# Spec 44 inventory

| Primitive | Path | API |
| --- | --- | --- |
| Button | `apps/web/src/shared/ui/button.tsx` | Native button props, `asChild`, `variant` (`primary`, `live`, `secondary`, `quiet`, `ghost-on-dark`), `size` (`default`, `large`). `stage` remains an alias for `live`. |
| Badge | `apps/web/src/shared/ui/badge.tsx` | Native span props, `tone` (`neutral`, `ok`, `warn`, `live`), `dot`. Existing `good`, `draft` and `stage` tones also work. Only a `live` dot pulses. |
| Panel | `apps/web/src/shared/ui/panel.tsx` | Native section props, optional `heading` and `action` nodes, `padded` defaults to `true`. Set `padded={false}` for content that needs to reach the card edges. |
| Segmented | `apps/web/src/shared/ui/segmented.tsx` | Group `label`, `options` with `value`, `label` and optional `disabled`, controlled `value`, `onChange(value)`, optional `className`. |
| Toast | `apps/web/src/shared/ui/toast.tsx` | `message: string \| null` and optional `onDismiss`. Clear the caller's message from `onDismiss` to allow showing the same message again later. |
| Shared stylesheet and tests | `apps/web/src/shared/ui/ui.css`, `apps/web/src/shared/ui/primitives.test.tsx` | Token-based styles and motion, variants, legacy names, controlled selection, and toast lifetime. |
