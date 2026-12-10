
import { PrismaClient } from '@prisma/client'
const db = new PrismaClient()
const subs = await db.subAccount.findMany({ where: { agencyId: '0e75802c-e3c4-43e4-9e46-5dcfc271648b' }, include: { Contact: true, Pipeline: { include: { Lane: { include: { Tickets: true } } } }, Funnels: { include: { FunnelPages: true } } } })
console.log('SUBS_IN_DB:', JSON.stringify(subs, null, 2))
await db.$disconnect()
