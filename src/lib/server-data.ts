import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { currentUser } from '@clerk/nextjs/server'
import { Role } from '@prisma/client'
import { db, withDbRetry } from './db'
import { getRazorpay } from './razorpay/client'

const ADMIN_ROLES: Role[] = ['AGENCY_OWNER', 'AGENCY_ADMIN']

/**
 * Deduplicates Clerk's `currentUser()` across Layout, Sidebar, and Page
 * within a single Next.js Server Component request.
 */
export const getRequestClerkUser = cache(async () => currentUser())

/**
 * Loads the signed-in user record with agency navigation, subscription, and
 * permissions at most once per request.
 */
export const getRequestAuthUser = cache(async () => {
  const clerkUser = await getRequestClerkUser()
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress
  if (!clerkUser || !email) return null

  return withDbRetry(() =>
    db.user.findUnique({
      where: { email },
      include: {
        Agency: {
          include: {
            SidebarOption: true,
            Subscription: true,
            SubAccount: {
              include: {
                SidebarOption: true,
              },
            },
          },
        },
        Permissions: true,
      },
    })
  )
})

/**
 * Loads recent activity notifications (capped to 25) without re-running Clerk
 * auth or agency membership lookups already verified by layout.
 */
export const getRequestAgencyNotifications = cache(
  async (
    agencyId: string,
    role: Role,
    allowedSubaccountIds: string[]
  ) => {
    const isAdmin = ADMIN_ROLES.includes(role)

    return withDbRetry(() =>
      db.notification.findMany({
        where: isAdmin
          ? { agencyId }
          : {
              agencyId,
              OR: [
                { subAccountId: null },
                { subAccountId: { in: allowedSubaccountIds } },
              ],
            },
        include: { User: true },
        orderBy: { createdAt: 'desc' },
        take: 25,
      })
    )
  }
)

export const getRequestAgencyOverview = cache(async (agencyId: string) =>
  withDbRetry(() =>
    db.agency.findUnique({
      where: { id: agencyId },
      select: {
        id: true,
        name: true,
        agencyLogo: true,
        companyEmail: true,
        goal: true,
        SubAccount: true,
        users: true,
        Subscription: true,
      },
    })
  )
)

export const getRequestAgencyLaunchpad = cache(async (agencyId: string) =>
  withDbRetry(() =>
    db.agency.findUnique({
      where: { id: agencyId },
      select: {
        id: true,
        name: true,
        agencyLogo: true,
        address: true,
        city: true,
        companyEmail: true,
        companyPhone: true,
        country: true,
        state: true,
        zipCode: true,
        Subscription: {
          select: { active: true },
        },
        _count: {
          select: {
            SubAccount: true,
            users: true,
          },
        },
      },
    })
  )
)

export const getRequestAgencyTeam = cache(async (agencyId: string) =>
  withDbRetry(async () => {
    const [agencyDetails, teamMembers, invitations] = await Promise.all([
      db.agency.findUnique({
        where: { id: agencyId },
        select: {
          id: true,
          Subscription: {
            select: { active: true, price: true },
          },
        },
      }),
      db.user.findMany({
        where: { agencyId },
        include: {
          Agency: {
            include: {
              SubAccount: true,
            },
          },
          Permissions: {
            include: {
              SubAccount: true,
            },
          },
        },
      }),
      db.invitation.findMany({
        where: { agencyId },
        orderBy: { email: 'asc' },
      }),
    ])

    return { agencyDetails, teamMembers, invitations }
  })
)

export const getRequestAgencyBilling = cache(async (agencyId: string) =>
  withDbRetry(() =>
    db.agency.findUnique({
      where: { id: agencyId },
      select: {
        id: true,
        customerId: true,
        Subscription: true,
      },
    })
  )
)

const plan199Id = process.env.RAZORPAY_PLAN_199 || 'plan_PwNt8gRjS5XuhW'
const plan49Id = process.env.RAZORPAY_PLAN_49 || 'plan_PwIBp5z4YxevI3'

/**
 * Fetches Razorpay subscription plans in parallel and caches them for 1 hour
 * so the Billing page renders pricing tiers immediately on SSR.
 */
export const getCachedRazorpayPlans = unstable_cache(
  async () => {
    const razorpay = getRazorpay()
    const [plan199, plan49] = await Promise.all([
      razorpay.plans.fetch(plan199Id),
      razorpay.plans.fetch(plan49Id),
    ])

    return [plan199, plan49].sort(
      (a: { item?: { amount?: string | number } }, b: { item?: { amount?: string | number } }) =>
        Number(a?.item?.amount || 0) - Number(b?.item?.amount || 0)
    )
  },
  ['razorpay-plans-v1'],
  { revalidate: 3600 }
)
