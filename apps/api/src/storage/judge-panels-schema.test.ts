import { randomUUID } from 'node:crypto'
import { Client } from 'pg'
import { describe, expect, it } from 'vitest'

const databaseUrl = process.env.PITCHRANK_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('PostgreSQL judge panel seats', () => {
  it('accepts seat 20 and rejects seat 21', async () => {
    const db = new Client({ connectionString: databaseUrl })
    await db.connect()
    try {
      await db.query('BEGIN')
      const competitionId = randomUUID()
      const firstJudge = randomUUID()
      const secondJudge = randomUUID()
      await db.query(`INSERT INTO "Competition" (id, slug, name) VALUES ($1, $2, 'Event')`, [competitionId, competitionId])
      await db.query(`INSERT INTO "User" (id, "displayName", role, "passwordHash")
        VALUES ($1, 'First judge', 'JUDGE', 'unused'), ($2, 'Second judge', 'JUDGE', 'unused')`, [firstJudge, secondJudge])
      const insert = 'INSERT INTO "JudgeAssignment" ("competitionId", "judgeId", seat) VALUES ($1, $2, $3) RETURNING seat'
      expect((await db.query(insert, [competitionId, firstJudge, 20])).rows).toEqual([{ seat: 20 }])
      await expect(db.query(insert, [competitionId, secondJudge, 21]))
        .rejects.toMatchObject({ code: '23514', constraint: 'JudgeAssignment_seat_range' })
    } finally {
      await db.query('ROLLBACK')
      await db.end()
    }
  })
})
