ALTER TABLE "Team"
  ADD COLUMN "registrationEntryId" TEXT,
  ADD COLUMN "registration" JSONB,
  ADD COLUMN "businessModel" JSONB,
  ADD COLUMN "legacyMemberNotes" TEXT;

CREATE UNIQUE INDEX "Team_competitionId_registrationEntryId_key"
  ON "Team"("competitionId", "registrationEntryId");
