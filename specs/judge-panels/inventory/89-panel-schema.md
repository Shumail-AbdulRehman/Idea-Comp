# 89. Judge panel schema

- The judge panels migration widens the existing seat check to 1–20 and retains the per-event unique seat constraint.
- The Prisma schema documents the internal order. A PostgreSQL test checks that seat 20 succeeds and seat 21 is rejected.
