BEGIN;

ALTER TABLE "Competition" ADD COLUMN "tracks" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    ADD CONSTRAINT "Competition_tracks_limit" CHECK (cardinality("tracks") <= 30);

WITH legacy_tracks AS (
    SELECT "competitionId", "pitchOrder", id,
        btrim(registration->>'track', U&'\0009\000A\000B\000C\000D\0020\00A0\1680\2000\2001\2002\2003\2004\2005\2006\2007\2008\2009\200A\2028\2029\202F\205F\3000\FEFF') AS track
    FROM "Team"
    WHERE jsonb_typeof(registration->'track') = 'string'
), distinct_tracks AS (
    SELECT DISTINCT ON ("competitionId", lower(track)) "competitionId", "pitchOrder", id, track
    FROM legacy_tracks
    WHERE track <> ''
    ORDER BY "competitionId", lower(track), "pitchOrder", id
), event_tracks AS (
    SELECT "competitionId", array_agg(track ORDER BY "pitchOrder", id) AS tracks
    FROM distinct_tracks
    GROUP BY "competitionId"
)
UPDATE "Competition" AS event
SET tracks = event_tracks.tracks
FROM event_tracks
WHERE event.id = event_tracks."competitionId";

COMMIT;
