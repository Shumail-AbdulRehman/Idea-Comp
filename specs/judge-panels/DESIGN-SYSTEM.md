# Design system — judge panels + UX fixes

Source: the shipped app, unchanged — tokens in [`../ui-redesign/DESIGN-SYSTEM.md`](../ui-redesign/DESIGN-SYSTEM.md) and [`../multi-event/DESIGN-SYSTEM.md`](../multi-event/DESIGN-SYSTEM.md), shell rules in [`../nav-redesign/DESIGN-SYSTEM.md`](../nav-redesign/DESIGN-SYSTEM.md). The user rejected a new direction on 2026-12-05 and asked to keep this one. **No new tokens.**

## Placement rules (the only design change)

- **Events button:** secondary button with a calendar icon in the top bar; filled ink style when on Events.
- **Page head:** title (display type) on the left; primary action on the right, aligned with the title's first line; help line under the title. Phones: action under the help, full width.
- **Event header:** chips directly after the name/edition; one action (Make current) on the right.
- **Row actions:** at most one visible button per row; the rest in a kebab menu (existing menu/dialog patterns).
- **Grouped decisions:** a count and the action it gates sit in one block (ballots in + Close judging).
