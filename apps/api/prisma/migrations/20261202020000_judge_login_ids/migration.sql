ALTER TABLE "User" ADD COLUMN "loginId" TEXT;
ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;

UPDATE "User"
SET "loginId" = 'PR-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
WHERE "role" = 'JUDGE' AND "email" NOT LIKE '%@pitchrank.demo';

CREATE UNIQUE INDEX "User_loginId_key" ON "User"("loginId");
