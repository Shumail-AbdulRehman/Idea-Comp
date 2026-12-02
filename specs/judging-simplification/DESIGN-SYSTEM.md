# Design system

Source: design/v3, Stage Desk approved 2026-12-02. Use the [existing tokens, typography and motion](../DESIGN-SYSTEM.md) and the [approved reference](../../design/v3/index.html).

## Form and confirmation

- Keep sign-in focused on the organizer email or judge ID field, password and one primary action. Keep labels visible and place errors adjacent to their related input or operation.
- Use the existing evaluation radio group and score summary. The confirmation names the team, shows the total and explains that submission is final. Apply the same modal focus and action rules to organizer roster removal and account access confirmations.
- After submission, use the existing read-only evaluation pattern. Keep the selected scores legible and make the next meaningful destination clear.

## Rosters and team profiles

- Let organizers open the team profile through the roster. Present project title, pitch number and member names in the same order for both roles. Use the project title as the pitch reference. Organizer details include member SAP IDs and emails.
- Present team member inputs in repeatable, labeled rows. Keep Add member near the list and give each removal action a member-specific accessible name. Stack fields in logical order on narrow screens and allow long email addresses to wrap in the read-only profile.
- Show each generated ID legibly in its organizer account row. Use distinct text and status for enabled and disabled access. Keep account access controls separate from roster removal and identify the affected judge in confirmation.

## Status and refresh

- Use judging status and completion counts as the stage context. Keep periodic HTTP refresh silent when nothing changes.
- Preserve existing focus and scroll position during a background refresh. Keep the scoring form available during transient refresh errors and give failed writes a visible retry path.
