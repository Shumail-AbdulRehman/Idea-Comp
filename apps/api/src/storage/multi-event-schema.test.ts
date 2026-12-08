import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Client } from 'pg'
import { describe, expect, it } from 'vitest'

const databaseUrl = process.env.PITCHRANK_TEST_DATABASE_URL
const previousMigrations = [
  '20261202000000_initial',
  '20261202010000_structured_team_members',
  '20261202020000_judge_login_ids',
  '20261202030000_workbook_registration',
]

async function applyMigration(db: Client, migration: string) {
  const path = new URL(`../../prisma/migrations/${migration}/migration.sql`, import.meta.url)
  await db.query(await readFile(path, 'utf8'))
}

async function withDatabase(run: (db: Client) => Promise<void>) {
  const db = new Client({ connectionString: databaseUrl })
  await db.connect()
  try {
    await run(db)
  } finally {
    await db.end()
  }
}

async function withMigratedRows(run: (db: Client, competitionId: string) => Promise<void>) {
  await withDatabase(async (db) => {
    await db.query('BEGIN')
    try {
      const competitionId = randomUUID()
      await db.query('INSERT INTO "Competition" (id, slug, name) VALUES ($1, $2, $3)',
        [competitionId, competitionId, 'Event'])
      await run(db, competitionId)
    } finally {
      await db.query('ROLLBACK')
    }
  })
}

async function withPreChangeSchema(run: (db: Client) => Promise<void>, migrations = previousMigrations) {
  await withDatabase(async (db) => {
    const schema = `multi_event_${randomUUID().replaceAll('-', '')}`
    await db.query(`CREATE SCHEMA "${schema}"`)
    try {
      await db.query(`SET search_path TO "${schema}"`)
      for (const migration of migrations) await applyMigration(db, migration)
      await run(db)
    } finally {
      await db.query('ROLLBACK')
      await db.query(`DROP SCHEMA "${schema}" CASCADE`)
    }
  })
}

const multiEventMigration = '20261204000000_multi_event'

describe.skipIf(!databaseUrl)('PostgreSQL event track backfill', () => {
  it('collects trimmed unique names by pitch order and preserves each registration', async () => {
    await withPreChangeSchema(async db => {
      const eventId = randomUUID()
      const otherId = randomUUID()
      const emptyId = randomUUID()
      await db.query(
        'INSERT INTO "Competition" (id, slug, name) VALUES ($1, $2, $2), ($3, $4, $4), ($5, $6, $6)',
        [eventId, 'main', otherId, 'other', emptyId, 'empty'],
      )
      const registrations = [
        { track: '\u00a0Software\t', leadSap: '0012' }, { track: ' Hardware ' }, { track: 'software' }, { track: '  ' }, null,
      ]
      for (const [index, registration] of registrations.entries()) {
        await db.query(
          'INSERT INTO "Team" (id, "competitionId", name, project, "pitchOrder", registration) VALUES ($1, $2, $3, $3, $4, $5)',
          [randomUUID(), eventId, 'Team', index + 1, registration],
        )
      }
      await db.query(
        'INSERT INTO "Team" (id, "competitionId", name, project, "pitchOrder", registration) VALUES ($1, $2, $3, $3, 1, $4)',
        [randomUUID(), otherId, 'Team', { track: ' Health ' }],
      )

      await applyMigration(db, '20261208000000_event_tracks')

      expect((await db.query('SELECT slug, tracks FROM "Competition" ORDER BY slug')).rows).toEqual([
        { slug: 'empty', tracks: [] },
        { slug: 'main', tracks: ['Software', 'Hardware'] },
        { slug: 'other', tracks: ['Health'] },
      ])
      const teams = await db.query('SELECT registration FROM "Team" WHERE "competitionId" = $1 ORDER BY "pitchOrder"', [eventId])
      expect(teams.rows.map(team => team.registration)).toEqual(registrations)
    }, [...previousMigrations, multiEventMigration, '20261206000000_judge_panels'])
  })
})

describe.skipIf(!databaseUrl)('PostgreSQL multi-event schema', () => {
  it('defaults events to non-current and refuses a second current event', async () => {
    await withMigratedRows(async (db, competitionId) => {
      const secondId = randomUUID()
      const second = await db.query('INSERT INTO "Competition" (id, slug, name) VALUES ($1, $2, $3) RETURNING "isCurrent"',
        [secondId, secondId, 'Second event'])
      expect(second.rows).toEqual([{ isCurrent: false }])

      await db.query('UPDATE "Competition" SET "isCurrent" = false WHERE "isCurrent"')
      await db.query('UPDATE "Competition" SET "isCurrent" = true WHERE id = $1', [competitionId])
      await expect(db.query('UPDATE "Competition" SET "isCurrent" = true WHERE id = $1', [secondId]))
        .rejects.toMatchObject({ code: '23505', constraint: 'Competition_one_current_key' })
    })
  })

  it.each([1, 11])('refuses a criterion with a highest score of %i', async (maxPoints) => {
    await withMigratedRows(async (db, competitionId) => {
      await expect(db.query(`INSERT INTO "Criterion" (id, "competitionId", name, "displayOrder", "maxPoints")
        VALUES ($1, $2, 'Criterion', 1, $3)`, [randomUUID(), competitionId, maxPoints]))
        .rejects.toMatchObject({ code: '23514', constraint: 'Criterion_maxPoints_range' })
    })
  })

  it('accepts both highest score bounds and stores a score of 10 for a criterion capped at 10', async () => {
    await withMigratedRows(async (db, competitionId) => {
      const lowerCriterionId = randomUUID()
      const criterionId = randomUUID()
      const judgeId = randomUUID()
      const teamId = randomUUID()
      const ballotId = randomUUID()
      const criteria = await db.query(`INSERT INTO "Criterion" (id, "competitionId", name, "displayOrder", "maxPoints")
        VALUES ($1, $3, 'Lower', 1, 2), ($2, $3, 'Upper', 2, 10) RETURNING "maxPoints"`,
        [lowerCriterionId, criterionId, competitionId])
      expect(criteria.rows).toEqual([{ maxPoints: 2 }, { maxPoints: 10 }])
      await db.query(`INSERT INTO "User" (id, "displayName", role, "passwordHash")
        VALUES ($1, 'Judge', 'JUDGE', 'unused')`, [judgeId])
      await db.query('INSERT INTO "JudgeAssignment" ("competitionId", "judgeId", seat) VALUES ($1, $2, 1)',
        [competitionId, judgeId])
      await db.query(`INSERT INTO "Team" (id, "competitionId", name, project, "pitchOrder") VALUES ($1, $2, 'Team', 'Project', 1)`,
        [teamId, competitionId])
      await db.query(`INSERT INTO "Ballot" (id, "competitionId", "teamId", "judgeId", "updatedAt")
        VALUES ($1, $2, $3, $4, now())`, [ballotId, competitionId, teamId, judgeId])

      const score = await db.query(`INSERT INTO "Score" ("competitionId", "ballotId", "criterionId", points)
        VALUES ($1, $2, $3, 10) RETURNING points`, [competitionId, ballotId, criterionId])
      expect(score.rows).toEqual([{ points: 10 }])
      await expect(db.query('UPDATE "Score" SET "criterionId" = $1 WHERE "ballotId" = $2', [lowerCriterionId, ballotId]))
        .rejects.toMatchObject({ code: '23514', message: 'Score exceeds the criterion maximum' })
    })
  })

  it('marks the newest non-demo event current and backfills all old criteria to five', async () => {
    await withPreChangeSchema(async (db) => {
      const olderId = randomUUID()
      const newestId = randomUUID()
      const demoId = randomUUID()
      await db.query(`INSERT INTO "Competition" (id, slug, name, "createdAt", "isDemo") VALUES
        ($1, 'older', 'Older', '2026-11-30', false),
        ($2, 'newest', 'Newest', '2026-12-01', false),
        ($3, 'demo', 'Demo', '2026-12-02', true)`, [olderId, newestId, demoId])
      await db.query(`INSERT INTO "Criterion" (id, "competitionId", name, "displayOrder", active) VALUES
        ($1, $4, 'Older criterion', 1, false),
        ($2, $5, 'Newest criterion', 1, true),
        ($3, $6, 'Demo criterion', 1, true)`,
        [randomUUID(), randomUUID(), randomUUID(), olderId, newestId, demoId])

      await applyMigration(db, multiEventMigration)

      expect((await db.query('SELECT slug, "isCurrent" FROM "Competition" ORDER BY "createdAt"')).rows).toEqual([
        { slug: 'older', isCurrent: false },
        { slug: 'newest', isCurrent: true },
        { slug: 'demo', isCurrent: false },
      ])
      expect((await db.query('SELECT "maxPoints" FROM "Criterion"')).rows)
        .toEqual([{ maxPoints: 5 }, { maxPoints: 5 }, { maxPoints: 5 }])
    })
  })

  it('marks a sole event current', async () => {
    await withPreChangeSchema(async (db) => {
      await db.query(`INSERT INTO "Competition" (id, slug, name) VALUES ($1, 'sole', 'Sole event')`, [randomUUID()])

      await applyMigration(db, multiEventMigration)

      expect((await db.query('SELECT "isCurrent" FROM "Competition"')).rows).toEqual([{ isCurrent: true }])
    })
  })

  it('can migrate without any events', async () => {
    await withPreChangeSchema(async (db) => {
      await applyMigration(db, multiEventMigration)

      expect((await db.query('SELECT "isCurrent" FROM "Competition"')).rows).toEqual([])
    })
  })
})
