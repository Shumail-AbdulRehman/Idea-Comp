BEGIN;

ALTER TABLE "Competition"
  ADD COLUMN "isCurrent" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "edition" TEXT;

ALTER TABLE "Criterion"
  ADD COLUMN "maxPoints" INTEGER NOT NULL DEFAULT 5,
  ADD CONSTRAINT "Criterion_maxPoints_range" CHECK ("maxPoints" BETWEEN 2 AND 10);

CREATE UNIQUE INDEX "Competition_one_current_key"
  ON "Competition" ("isCurrent") WHERE "isCurrent";

UPDATE "Competition"
SET "isCurrent" = true
WHERE "id" = (
  SELECT "id"
  FROM "Competition"
  WHERE NOT "isDemo"
  ORDER BY "createdAt" DESC, "id" DESC
  LIMIT 1
)
AND NOT EXISTS (SELECT 1 FROM "Competition" WHERE "isCurrent");

ALTER TABLE "Score"
  DROP CONSTRAINT "Score_points_range",
  ADD CONSTRAINT "Score_points_range" CHECK ("points" BETWEEN 1 AND 10);

CREATE FUNCTION check_score_criterion_max_points() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "Criterion"
    WHERE "competitionId" = NEW."competitionId"
      AND "id" = NEW."criterionId"
      AND "maxPoints" < NEW."points"
  ) THEN
    RAISE EXCEPTION 'Score exceeds the criterion maximum' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "Score_criterion_max_points"
  BEFORE INSERT OR UPDATE OF "points", "criterionId", "competitionId" ON "Score"
  FOR EACH ROW EXECUTE FUNCTION check_score_criterion_max_points();

COMMIT;
