import { randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { emailInput, passwordInput } from '@pitchrank/contracts/configuration'
import { rixon26Rubric } from '@pitchrank/contracts/rubric'
import { readConfig } from '../../app/config.js'
import { createStorage } from '../../storage/client.js'

const config = readConfig(process.env)
if (!config.DATABASE_URL) throw new Error('DATABASE_URL is required to initialize a competition.')
const inputs = z.object({ email: emailInput, name: z.string().trim().min(1).max(100), password: passwordInput })
const organizer = inputs.safeParse({ email: process.env.ORGANIZER_EMAIL, name: process.env.ORGANIZER_NAME, password: process.env.ORGANIZER_PASSWORD })
if (!organizer.success || organizer.data.email.endsWith('@pitchrank.demo')) {
  throw new Error('Set ORGANIZER_EMAIL, ORGANIZER_NAME and a password of at least 12 characters.')
}
const { email, name, password } = organizer.data
const storage = createStorage(config.DATABASE_URL)
try {
  const passwordHash = await bcrypt.hash(password, 12)
  await storage.serializable(async db => {
    const existing = await db.competition.findUnique({ where: { slug: config.COMPETITION_SLUG } })
    if (existing) throw new Error('That competition slug already exists. Initialization leaves existing data intact.')
    const existingUser = await db.user.findUnique({ where: { email } })
    if (existingUser) throw new Error('That organizer email already exists. Initialization leaves existing accounts intact.')
    const competitionId = randomUUID()
    const organizerId = randomUUID()
    await db.user.create({ data: { id: organizerId, email, displayName: name, passwordHash, role: 'ORGANIZER' } })
    await db.competition.create({ data: { id: competitionId, slug: config.COMPETITION_SLUG, name: 'RIXON 26' } })
    await db.criterion.createMany({ data: rixon26Rubric.map(([name, description], index) => ({
      id: randomUUID(), competitionId, name, description, displayOrder: index + 1,
    })) })
    await db.auditEvent.create({ data: { competitionId, actorId: organizerId, operation: 'INITIALIZE_EVENT' } })
  })
  console.log('Competition initialized in Setup with the official RIXON 26 rubric.')
} finally {
  await storage.close()
}
