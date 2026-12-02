-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('JUDGE', 'ORGANIZER');

-- CreateEnum
CREATE TYPE "CompetitionStatus" AS ENUM ('SETUP', 'JUDGING', 'COMPLETED');

-- CreateEnum
CREATE TYPE "BallotStatus" AS ENUM ('DRAFT', 'SUBMITTED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "csrfTokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "revokedAt" TIMESTAMPTZ,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Competition" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "status" "CompetitionStatus" NOT NULL DEFAULT 'SETUP',
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "currentTeamId" UUID,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMPTZ,
    "completedAt" TIMESTAMPTZ,

    CONSTRAINT "Competition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JudgeAssignment" (
    "competitionId" UUID NOT NULL,
    "judgeId" UUID NOT NULL,
    "seat" INTEGER NOT NULL,

    CONSTRAINT "JudgeAssignment_pkey" PRIMARY KEY ("competitionId","judgeId")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" UUID NOT NULL,
    "competitionId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "project" TEXT NOT NULL,
    "description" TEXT,
    "teamLead" TEXT,
    "organization" TEXT,
    "members" TEXT[],
    "pitchOrder" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Criterion" (
    "id" UUID NOT NULL,
    "competitionId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Criterion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ballot" (
    "id" UUID NOT NULL,
    "competitionId" UUID NOT NULL,
    "judgeId" UUID NOT NULL,
    "teamId" UUID NOT NULL,
    "status" "BallotStatus" NOT NULL DEFAULT 'DRAFT',
    "revision" INTEGER NOT NULL DEFAULT 0,
    "remarks" TEXT,
    "updatedAt" TIMESTAMPTZ NOT NULL,
    "submittedAt" TIMESTAMPTZ,

    CONSTRAINT "Ballot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Score" (
    "competitionId" UUID NOT NULL,
    "ballotId" UUID NOT NULL,
    "criterionId" UUID NOT NULL,
    "points" INTEGER NOT NULL,

    CONSTRAINT "Score_pkey" PRIMARY KEY ("ballotId","criterionId")
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" UUID NOT NULL,
    "competitionId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "operation" TEXT NOT NULL,
    "reference" TEXT,
    "reason" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Session_userId_revokedAt_idx" ON "Session"("userId", "revokedAt");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "Competition_slug_key" ON "Competition"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Competition_id_currentTeamId_key" ON "Competition"("id", "currentTeamId");

-- CreateIndex
CREATE INDEX "JudgeAssignment_judgeId_idx" ON "JudgeAssignment"("judgeId");

-- CreateIndex
CREATE UNIQUE INDEX "JudgeAssignment_competitionId_seat_key" ON "JudgeAssignment"("competitionId", "seat");

-- CreateIndex
CREATE UNIQUE INDEX "Team_competitionId_id_key" ON "Team"("competitionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Team_competitionId_pitchOrder_key" ON "Team"("competitionId", "pitchOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Criterion_competitionId_id_key" ON "Criterion"("competitionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Criterion_competitionId_displayOrder_key" ON "Criterion"("competitionId", "displayOrder");

-- CreateIndex
CREATE INDEX "Ballot_competitionId_teamId_status_idx" ON "Ballot"("competitionId", "teamId", "status");

-- CreateIndex
CREATE INDEX "Ballot_competitionId_judgeId_submittedAt_idx" ON "Ballot"("competitionId", "judgeId", "submittedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Ballot_competitionId_id_key" ON "Ballot"("competitionId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Ballot_competitionId_judgeId_teamId_key" ON "Ballot"("competitionId", "judgeId", "teamId");

-- CreateIndex
CREATE INDEX "Score_competitionId_criterionId_idx" ON "Score"("competitionId", "criterionId");

-- CreateIndex
CREATE INDEX "AuditEvent_competitionId_createdAt_idx" ON "AuditEvent"("competitionId", "createdAt");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Competition" ADD CONSTRAINT "Competition_id_currentTeamId_fkey" FOREIGN KEY ("id", "currentTeamId") REFERENCES "Team"("competitionId", "id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "JudgeAssignment" ADD CONSTRAINT "JudgeAssignment_competitionId_fkey" FOREIGN KEY ("competitionId") REFERENCES "Competition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JudgeAssignment" ADD CONSTRAINT "JudgeAssignment_judgeId_fkey" FOREIGN KEY ("judgeId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_competitionId_fkey" FOREIGN KEY ("competitionId") REFERENCES "Competition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Criterion" ADD CONSTRAINT "Criterion_competitionId_fkey" FOREIGN KEY ("competitionId") REFERENCES "Competition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ballot" ADD CONSTRAINT "Ballot_competitionId_teamId_fkey" FOREIGN KEY ("competitionId", "teamId") REFERENCES "Team"("competitionId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ballot" ADD CONSTRAINT "Ballot_competitionId_judgeId_fkey" FOREIGN KEY ("competitionId", "judgeId") REFERENCES "JudgeAssignment"("competitionId", "judgeId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Score" ADD CONSTRAINT "Score_competitionId_ballotId_fkey" FOREIGN KEY ("competitionId", "ballotId") REFERENCES "Ballot"("competitionId", "id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Score" ADD CONSTRAINT "Score_competitionId_criterionId_fkey" FOREIGN KEY ("competitionId", "criterionId") REFERENCES "Criterion"("competitionId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_competitionId_fkey" FOREIGN KEY ("competitionId") REFERENCES "Competition"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Product invariants not represented by Prisma's schema language.
ALTER TABLE "User" ADD CONSTRAINT "User_email_normalized" CHECK ("email" = lower(btrim("email")));
ALTER TABLE "JudgeAssignment" ADD CONSTRAINT "JudgeAssignment_seat_range" CHECK ("seat" BETWEEN 1 AND 3);
ALTER TABLE "Team" ADD CONSTRAINT "Team_pitchOrder_positive" CHECK ("pitchOrder" > 0);
ALTER TABLE "Criterion" ADD CONSTRAINT "Criterion_displayOrder_positive" CHECK ("displayOrder" > 0);
ALTER TABLE "Ballot" ADD CONSTRAINT "Ballot_revision_nonnegative" CHECK ("revision" >= 0);
ALTER TABLE "Ballot" ADD CONSTRAINT "Ballot_submission_timestamp" CHECK (("status" = 'SUBMITTED') = ("submittedAt" IS NOT NULL));
ALTER TABLE "Score" ADD CONSTRAINT "Score_points_range" CHECK ("points" BETWEEN 1 AND 5);

CREATE FUNCTION prevent_audit_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Audit events are append-only' USING ERRCODE = '23514';
END;
$$;

CREATE TRIGGER "AuditEvent_append_only"
BEFORE UPDATE OR DELETE ON "AuditEvent"
FOR EACH ROW EXECUTE FUNCTION prevent_audit_mutation();
