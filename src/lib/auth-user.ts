import { cache } from 'react'
import { currentUser } from '@clerk/nextjs/server'
import { db, withDbRetry } from './db'

/**
 * Returns the signed-in Clerk user and the agency it belongs to.
 * `null` means not signed in; `agencyId: null` means no agency yet.
 */
export const getCurrentUserAgency = cache(async () => {
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress

  if (!email) return null

  const userData = await withDbRetry(() =>
    db.user.findUnique({
      where: { email },
      select: { id: true, agencyId: true, role: true },
    })
  )

  return {
    id: userData?.id ?? null,
    email,
    agencyId: userData?.agencyId ?? null,
    role: userData?.role ?? null,
  }
})
