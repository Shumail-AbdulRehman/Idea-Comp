# Spec 02 inventory

- `resultsSchema` parses a judging response with `final: false` and a pitch-ordered `waiting` list, or a completed response with `final: true` and an empty waiting list.
- The organizer results route uses `rankResults` inside its serializable read and counts submitted live panel ballots for waiting teams.
- The completed schema normalizes the original final response shape for compatibility with existing consumers.
