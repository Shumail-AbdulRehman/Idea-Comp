import { z } from 'zod'
import { emailInput, judgeLoginId } from '@pitchrank/contracts/configuration'

export const credentialsSchema = z.object({
  identifier: z.union([emailInput, judgeLoginId]),
  password: z.string().min(1).max(72),
}).strict()

export const sessionSchema = z.object({
  user: z.object({
    id: z.uuid(),
    displayName: z.string().min(1),
    role: z.enum(['JUDGE', 'ORGANIZER']),
  }),
  csrfToken: z.string().min(32),
  expiresAt: z.iso.datetime(),
})

export type CurrentSession = z.infer<typeof sessionSchema>
