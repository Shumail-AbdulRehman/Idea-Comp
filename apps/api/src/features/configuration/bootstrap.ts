import { randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import { z } from 'zod'
import { emailInput, passwordInput } from '@pitchrank/contracts/configuration'
import { rixon26Rubric } from '@pitchrank/contracts/rubric'
import { readConfig } from '../../app/config.js'
import { createStorage } from '../../storage/client.js'
import { createEvent } from '../events/service.js'
import { retrySerializable } from '../lifecycle/service.js'

const config = readConfig(process.env)
if (!config.DATABASE_URL) throw new Error('DATABASE_URL is required to initialize PitchRank.')
const inputs = z.object({ email: emailInput, name: z.string().trim().min(1).max(100), password: passwordInput })
const organizer = inputs.safeParse({ email: process.env.ORGANIZER_EMAIL, name: process.env.ORGANIZER_NAME, password: process.env.ORGANIZER_PASSWORD })
if (!organizer.success || organizer.data.email.endsWith('@pitchrank.demo')) {
  throw new Error('Set ORGANIZER_EMAIL, ORGANIZER_NAME and a password of at least 12 characters.')
}
const { email, name, password } = organizer.data
const storage = createStorage(config.DATABASE_URL)
try {
  const passwordHash = await bcrypt.hash(password, 12)
  const createdEvent = await retrySerializable(storage.serializable, async db => {
    const existingUser = await db.user.findUnique({ where: { email } })
    if (existingUser) throw new Error('That organizer email already exists. Initialization leaves existing accounts intact.')
    const account = await db.user.create({
      data: { id: randomUUID(), email, displayName: name, passwordHash, role: 'ORGANIZER' },
    })
    if (await db.competition.count()) return null

    return createEvent(db, account.id, { name: 'RIXON 26', criteriaSource: { type: 'none' } },
      rixon26Rubric.map(([name, description], index) => ({ name, description, displayOrder: index + 1, maxPoints: 5 })))
  })
  console.log(createdEvent
    ? 'Organizer created. RIXON 26 is current in Setup with the official rubric.'
    : 'Organizer created. Existing events were left intact.')
} finally {
  await storage.close()
}
