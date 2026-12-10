import { PrismaClient } from '@prisma/client'

const prismaClientSingleton = () => {
  return new PrismaClient()
}

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined
}

const db = globalForPrisma.prisma ?? prismaClientSingleton()
globalForPrisma.prisma = db

const TRANSIENT_DB_ERRORS = [
  'Server has closed the connection',
  'ConnectionReset',
  'ECONNRESET',
  'Can\'t reach database server',
  'P1017',
]

/**
 * Retries a read/idempotent query once when the remote MySQL proxy drops an
 * idle pooled TCP socket (`P1017` / "Server has closed the connection").
 */
export async function withDbRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    const isTransient = TRANSIENT_DB_ERRORS.some((token) =>
      message.includes(token)
    )
    if (!isTransient) throw error

    await db.$connect().catch(() => {})
    await new Promise((resolve) => setTimeout(resolve, 120))
    return operation()
  }
}

export default db
export { db }
