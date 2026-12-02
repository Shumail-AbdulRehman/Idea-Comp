import { PrismaPg } from '@prisma/adapter-pg'
import { Prisma, PrismaClient } from '../generated/prisma/client.js'

export function createStorage(databaseUrl: string) {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) })
  return {
    prisma,
    async health() {
      await prisma.$queryRaw`SELECT 1`
    },
    async close() {
      await prisma.$disconnect()
    },
    serializable<T>(work: (transaction: Prisma.TransactionClient) => Promise<T>) {
      return prisma.$transaction(work, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
    },
  }
}

export type Storage = ReturnType<typeof createStorage>
