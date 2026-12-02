ALTER TABLE "Team" ADD COLUMN "memberDetails" JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE "Team" AS team
SET "memberDetails" = COALESCE(
  (
    SELECT jsonb_agg(jsonb_build_object('name', member.name, 'sap', NULL, 'email', NULL) ORDER BY member.position)
    FROM unnest(team."members") WITH ORDINALITY AS member(name, position)
    WHERE btrim(member.name) <> ''
  ),
  '[]'::jsonb
);

ALTER TABLE "Team" DROP COLUMN "members";
ALTER TABLE "Team" RENAME COLUMN "memberDetails" TO "members";
ALTER TABLE "Team" ADD CONSTRAINT "Team_members_array" CHECK (jsonb_typeof("members") = 'array');
