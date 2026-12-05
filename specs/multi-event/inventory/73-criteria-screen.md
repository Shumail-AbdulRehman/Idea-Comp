# Inventory fragment — spec 73

| Item | Path | Use |
| --- | --- | --- |
| Criteria route | `apps/web/src/features/criteria/route.tsx` | Event-scoped organizer route using the shared organizer shell and past-event tabs. |
| Criteria page | `apps/web/src/features/criteria/criteria.tsx` | Editable rubric, wording-only editor, completed view, scoring totals and CSRF-protected mutations. |
| Criteria layout | `apps/web/src/features/criteria/criteria.css` | Token-based totals, responsive criterion rows, inline fields and confirmation dialog. |
| Criteria tests | `apps/web/src/features/criteria/criteria.test.tsx` | Fetch-backed component tests for rubric totals, order, writes, event modes and recovery from write errors. |
