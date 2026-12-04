# Spec 60 inventory — Current event and highest score

| Item | Path | Use |
| --- | --- | --- |
| Event fields | `apps/api/prisma/schema.prisma` | `Competition.isCurrent` defaults to false. `Competition.edition` stores the optional edition or track. |
| Criterion maximum | `apps/api/prisma/schema.prisma` | `Criterion.maxPoints` defaults to 5. PostgreSQL accepts whole numbers from 2 to 10. |
| Multi-event migration | `apps/api/prisma/migrations/20261204000000_multi_event/migration.sql` | Marks the newest non-demo event current and enforces one current event at most. Existing criteria receive a maximum of 5. Score writes enforce the range from 1 to the referenced criterion's maximum. |
| Generated types | `apps/api/src/generated/prisma/` | Prisma client reads and writes the new fields. |
| PostgreSQL checks | `apps/api/src/storage/multi-event-schema.test.ts` | Verifies the backfill and score constraints against the disposable database set by `PITCHRANK_TEST_DATABASE_URL`. |
