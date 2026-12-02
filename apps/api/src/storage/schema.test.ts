import { randomUUID } from 'node:crypto'
import { Client } from 'pg'
import { describe, expect, it } from 'vitest'

const databaseUrl = process.env.PITCHRANK_TEST_DATABASE_URL

async function withRows(run: (db: Client, ids: Record<'user' | 'event' | 'otherEvent' | 'team' | 'otherTeam' | 'criterion' | 'otherCriterion' | 'ballot' | 'audit', string>) => Promise<void>) {
  const db = new Client({ connectionString: databaseUrl })
  await db.connect()
  const ids = {
    user: randomUUID(), event: randomUUID(), otherEvent: randomUUID(), team: randomUUID(),
    otherTeam: randomUUID(), criterion: randomUUID(), otherCriterion: randomUUID(), ballot: randomUUID(), audit: randomUUID(),
  }
  try {
    await db.query('BEGIN')
    await db.query('INSERT INTO "User" (id,email,"displayName",role,"passwordHash") VALUES ($1,$2,\'Judge\',\'JUDGE\',\'unused\')', [ids.user, ids.user + '@example.test'])
    await db.query('INSERT INTO "Competition" (id,slug,name) VALUES ($1,$1::uuid::text,\'Event\'),($2,$2::uuid::text,\'Other event\')', [ids.event, ids.otherEvent])
    await db.query('INSERT INTO "JudgeAssignment" ("competitionId","judgeId",seat) VALUES ($1,$2,1)', [ids.event, ids.user])
    await db.query('INSERT INTO "Team" (id,"competitionId",name,project,"pitchOrder") VALUES ($1,$2,\'A\',\'A\',1),($3,$4,\'B\',\'B\',1)', [ids.team,ids.event,ids.otherTeam,ids.otherEvent])
    await db.query('INSERT INTO "Criterion" (id,"competitionId",name,"displayOrder") VALUES ($1,$2,\'Criterion\',1),($3,$4,\'Other criterion\',1)', [ids.criterion,ids.event,ids.otherCriterion,ids.otherEvent])
    await db.query('INSERT INTO "Ballot" (id,"competitionId","teamId","judgeId","updatedAt") VALUES ($1,$2,$3,$4,now())', [ids.ballot,ids.event,ids.team,ids.user])
    await db.query('INSERT INTO "AuditEvent" (id,"competitionId","actorId",operation) VALUES ($1,$2,$3,\'TEST\')', [ids.audit,ids.event,ids.user])
    await run(db, ids)
  } finally {
    await db.query('ROLLBACK')
    await db.end()
  }
}

describe.skipIf(!databaseUrl)('PostgreSQL migration invariants', () => {
  it('rejects two ballots for the same event, team and assigned judge', async () => {
    await withRows(async (db, ids) => {
      await expect(db.query('INSERT INTO "Ballot" (id,"competitionId","teamId","judgeId","updatedAt") VALUES ($1,$2,$3,$4,now())',
        [randomUUID(),ids.event,ids.team,ids.user])).rejects.toMatchObject({ code: '23505' })
    })
  })

  it('rejects a score outside 1–5', async () => {
    await withRows(async (db, ids) => {
      await expect(db.query('INSERT INTO "Score" ("competitionId","ballotId","criterionId",points) VALUES ($1,$2,$3,6)',
        [ids.event,ids.ballot,ids.criterion])).rejects.toMatchObject({ code: '23514' })
    })
  })

  it('rejects a criterion from a different competition', async () => {
    await withRows(async (db, ids) => {
      await expect(db.query('INSERT INTO "Score" ("competitionId","ballotId","criterionId",points) VALUES ($1,$2,$3,4)',
        [ids.event,ids.ballot,ids.otherCriterion])).rejects.toMatchObject({ code: '23503' })
    })
  })

  it('rejects a presenter from a different competition', async () => {
    await withRows(async (db, ids) => {
      await expect(db.query('UPDATE "Competition" SET "currentTeamId"=$1 WHERE id=$2',
        [ids.otherTeam,ids.event])).rejects.toMatchObject({ code: '23503' })
    })
  })

  it('keeps registration entry IDs unique within a competition', async () => {
    await withRows(async (db, ids) => {
      await db.query('UPDATE "Team" SET "registrationEntryId"=$1 WHERE id IN ($2,$3)', ['001', ids.team, ids.otherTeam])
      await expect(db.query(`INSERT INTO "Team" (id,"competitionId",name,project,"pitchOrder","registrationEntryId")
        VALUES ($1,$2,'C','C',3,$3)`, [randomUUID(), ids.event, '001'])).rejects.toMatchObject({ code: '23505' })
    })
  })

  it('rejects modification of an existing audit event', async () => {
    await withRows(async (db, ids) => {
      await expect(db.query('UPDATE "AuditEvent" SET operation=\'EDITED\' WHERE id=$1',
        [ids.audit])).rejects.toMatchObject({ code: '23514' })
    })
  })
})
