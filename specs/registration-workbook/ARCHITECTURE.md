# Workbook registration architecture

Reuse the [HTTP app architecture](../judging-simplification/ARCHITECTURE.md). Store a unique registration ID per competition and two validated sections on each Team. The organizer view and assigned-judge team detail route expose the supplied workbook fields. The judge list, dashboard and scorecard keep their smaller projections. The one-time workbook command is an atomic Setup operation with conflict detection.

The organizer interface routes Teams and Judges separately. Legacy Setup URLs redirect to those destinations. The operating phase remains visible in the event header. The HTTP shell is fetched fresh, and response validation errors surface a reload action.
