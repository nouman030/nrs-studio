"use server"

import { auth, clerkClient, currentUser } from "@clerk/nextjs/server"
import { db, withDbRetry } from "./db"
import { redirect } from "next/navigation"
import {
  Agency,
  Lane,
  Plan,
  Prisma,
  Role,
  SubAccount,
  Tag,
  Ticket,
  User,
} from "@prisma/client"
import { v4 } from "uuid"
import { CreateFunnelFormSchema, CreateMediaType, UpsertFunnelPage } from "./types"
import { z } from "zod"
import { revalidatePath } from "next/cache"

const ADMIN_ROLES: Role[] = ["AGENCY_OWNER", "AGENCY_ADMIN"]

function getActiveSubscriptionLimits(
  subscription?: { active: boolean; price: string | null } | null
) {
  const isActive = Boolean(subscription?.active)
  const price = isActive ? Number(subscription?.price || 0) : 0

  if (price >= 100) {
    return {
      isActive,
      price,
      subaccountLimit: Infinity,
      teamSeatLimit: Infinity,
      funnelLimit: Infinity,
    }
  }
  if (price > 0) {
    return {
      isActive,
      price,
      subaccountLimit: 10,
      teamSeatLimit: 10,
      funnelLimit: 5,
    }
  }
  return {
    isActive: false,
    price: 0,
    subaccountLimit: 3,
    teamSeatLimit: 2,
    funnelLimit: 1,
  }
}

async function requireAuthenticatedUser() {
  const { userId } = await auth()
  if (!userId) {
    throw new Error("Unauthorized")
  }

  let dbUser = await withDbRetry(() =>
    db.user.findUnique({
      where: { id: userId },
      include: {
        Permissions: true,
        Agency: {
          include: {
            Subscription: true,
            SubAccount: true,
          },
        },
      },
    })
  )

  if (dbUser) {
    return { email: dbUser.email, dbUser }
  }

  const clerkUser = await currentUser()
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress
  if (!clerkUser || !email) {
    throw new Error("Unauthorized")
  }

  dbUser = await withDbRetry(() =>
    db.user.findUnique({
      where: { email },
      include: {
        Permissions: true,
        Agency: {
          include: {
            Subscription: true,
            SubAccount: true,
          },
        },
      },
    })
  )

  return { email, dbUser }
}

async function requireAgencyAccess(
  agencyId: string,
  allowedRoles: Role[] = ADMIN_ROLES
) {
  if (!agencyId) throw new Error("Agency ID is required")
  const { email, dbUser } = await requireAuthenticatedUser()

  if (!dbUser || dbUser.agencyId !== agencyId) {
    throw new Error("Forbidden")
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(dbUser.role)) {
    throw new Error("Forbidden")
  }

  return { email, dbUser }
}

async function requireSubaccountAccess(subaccountId: string) {
  if (!subaccountId) throw new Error("Subaccount ID is required")
  const { email, dbUser } = await requireAuthenticatedUser()
  if (!dbUser || !dbUser.agencyId) {
    throw new Error("Forbidden")
  }

  const subaccount = await db.subAccount.findUnique({
    where: { id: subaccountId },
    include: {
      Agency: {
        include: { Subscription: true },
      },
    },
  })

  if (!subaccount || subaccount.agencyId !== dbUser.agencyId) {
    throw new Error("Forbidden")
  }

  const isAdmin = ADMIN_ROLES.includes(dbUser.role)
  if (!isAdmin) {
    const hasPermission = dbUser.Permissions.some(
      (p) => p.subAccountId === subaccountId && p.access
    )
    if (!hasPermission) {
      throw new Error("Forbidden")
    }
  }

  return { email, dbUser, subaccount, isAdmin }
}

export const getAuthUserDetails = async () => {
  const user = await currentUser()
  const email = user?.emailAddresses?.[0]?.emailAddress
  if (!user || !email) {
    return
  }

  const userData = await withDbRetry(() =>
    db.user.findUnique({
      where: {
        email,
      },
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

  return userData
}

async function writeActivityNotification({
  agencyId,
  description,
  subaccountId,
  actorUserId,
  actorName,
}: {
  agencyId?: string
  description: string
  subaccountId?: string
  actorUserId: string
  actorName: string
}) {
  let foundAgencyId = agencyId
  if (!foundAgencyId) {
    if (!subaccountId) {
      throw new Error("You need to provide at least an agency Id or subaccount Id")
    }
    const subaccount = await db.subAccount.findUnique({
      where: { id: subaccountId },
      select: { agencyId: true },
    })
    if (subaccount) foundAgencyId = subaccount.agencyId
  }
  if (!foundAgencyId) return

  await db.notification.create({
    data: {
      notification: `${actorName} | ${description}`,
      User: { connect: { id: actorUserId } },
      Agency: { connect: { id: foundAgencyId } },
      ...(subaccountId ? { SubAccount: { connect: { id: subaccountId } } } : {}),
    },
  })
}

export const seveActivityLogsNotification = async ({
  agencyId,
  description,
  subaccountId,
}: {
  agencyId?: string
  description: string
  subaccountId?: string
}) => {
  const { dbUser } = await requireAuthenticatedUser()
  if (!dbUser || !dbUser.agencyId) {
    return
  }

  if (subaccountId) {
    const subaccount = await db.subAccount.findUnique({
      where: { id: subaccountId },
      select: { agencyId: true },
    })
    if (!subaccount || subaccount.agencyId !== dbUser.agencyId) {
      throw new Error("Forbidden")
    }
  } else if (agencyId && agencyId !== dbUser.agencyId) {
    throw new Error("Forbidden")
  }

  await writeActivityNotification({
    agencyId: agencyId || dbUser.agencyId,
    description,
    subaccountId,
    actorUserId: dbUser.id,
    actorName: dbUser.name,
  })
}

export const verifyAndAcceptInvitation = async () => {
  const user = await currentUser()
  if (!user) return redirect("/agency/sign-in")

  const email = user.emailAddresses?.[0]?.emailAddress
  if (!email) return redirect("/agency/sign-in")

  const existingUser = await withDbRetry(() =>
    db.user.findUnique({
      where: { email },
    })
  )
  if (existingUser?.agencyId) {
    return existingUser.agencyId
  }

  const invitationExists = await withDbRetry(() =>
    db.invitation.findUnique({
      where: {
        email,
        status: "PENDING",
      },
    })
  )

  if (invitationExists && invitationExists.role !== "AGENCY_OWNER") {
    const fallbackName =
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
      email.split("@")[0] ||
      "Team Member"

    const userDetails = existingUser
      ? await db.user.update({
          where: { id: existingUser.id },
          data: {
            agencyId: invitationExists.agencyId,
            role: invitationExists.role,
            avatarUrl: user.imageUrl,
            name: existingUser.name || fallbackName,
          },
        })
      : await db.user.create({
          data: {
            email,
            agencyId: invitationExists.agencyId,
            avatarUrl: user.imageUrl,
            id: user.id,
            name: fallbackName,
            role: invitationExists.role,
          },
        })

    if (userDetails) {
      await writeActivityNotification({
        agencyId: invitationExists.agencyId,
        description: "Joined",
        subaccountId: undefined,
        actorUserId: userDetails.id,
        actorName: userDetails.name,
      })

      const clerk = await clerkClient()
      await clerk.users.updateUserMetadata(user.id, {
        privateMetadata: {
          role: userDetails.role || "SUBACCOUNT_USER",
        },
      })

      await db.invitation.update({
        where: { email: userDetails.email },
        data: { status: "ACCEPTED" },
      })

      return userDetails.agencyId
    }
    return null
  }

  return existingUser ? existingUser.agencyId : null
}

export const updateAgencyDetails = async (
  agencyId: string,
  agencyDetails: Partial<Agency>
) => {
  const { dbUser } = await requireAgencyAccess(agencyId, ADMIN_ROLES)

  const allowedUpdate: Prisma.AgencyUpdateInput = {}
  if (typeof agencyDetails.name === "string") allowedUpdate.name = agencyDetails.name
  if (typeof agencyDetails.agencyLogo === "string")
    allowedUpdate.agencyLogo = agencyDetails.agencyLogo
  if (typeof agencyDetails.companyEmail === "string")
    allowedUpdate.companyEmail = agencyDetails.companyEmail
  if (typeof agencyDetails.companyPhone === "string")
    allowedUpdate.companyPhone = agencyDetails.companyPhone
  if (typeof agencyDetails.whiteLabel === "boolean")
    allowedUpdate.whiteLabel = agencyDetails.whiteLabel
  if (typeof agencyDetails.address === "string") allowedUpdate.address = agencyDetails.address
  if (typeof agencyDetails.city === "string") allowedUpdate.city = agencyDetails.city
  if (typeof agencyDetails.zipCode === "string") allowedUpdate.zipCode = agencyDetails.zipCode
  if (typeof agencyDetails.state === "string") allowedUpdate.state = agencyDetails.state
  if (typeof agencyDetails.country === "string") allowedUpdate.country = agencyDetails.country
  if (typeof agencyDetails.goal === "number" && agencyDetails.goal >= 1) {
    allowedUpdate.goal = Math.floor(agencyDetails.goal)
  }

  const response = await db.agency.update({
    where: { id: agencyId },
    data: allowedUpdate,
  })

  if (typeof allowedUpdate.goal === "number") {
    await writeActivityNotification({
      agencyId,
      description: `Updated the agency goal to | ${allowedUpdate.goal} subaccounts`,
      actorUserId: dbUser.id,
      actorName: dbUser.name,
    })
  }

  revalidatePath(`/agency/${agencyId}`)
  revalidatePath(`/agency/${agencyId}/launchpad`)
  revalidatePath(`/agency/${agencyId}/settings`)
  return response
}

export const deleteAgency = async (agencyId: string) => {
  await requireAgencyAccess(agencyId, ["AGENCY_OWNER"])
  await db.subscription.deleteMany({ where: { agencyId } })
  const response = await db.agency.delete({ where: { id: agencyId } })
  return response
}

export const initUser = async (newUser: Partial<User>) => {
  const clerkUser = await currentUser()
  const email = clerkUser?.emailAddresses?.[0]?.emailAddress
  if (!clerkUser || !email) return null

  const existing = await db.user.findUnique({ where: { email } })
  const displayName =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim() ||
    email.split("@")[0] ||
    "Studio Owner"

  if (existing) {
    const safeUpdate: Prisma.UserUpdateInput = {
      avatarUrl: newUser.avatarUrl ?? (existing.avatarUrl || clerkUser.imageUrl),
    }
    if (newUser.name?.trim()) {
      safeUpdate.name = newUser.name.trim()
    }
    // Only grant AGENCY_OWNER during initial onboarding when the user does not belong to an agency yet.
    if (!existing.agencyId && newUser.role === "AGENCY_OWNER") {
      safeUpdate.role = "AGENCY_OWNER"
      const clerk = await clerkClient()
      await clerk.users.updateUserMetadata(clerkUser.id, {
        privateMetadata: { role: "AGENCY_OWNER" },
      })
    }

    return db.user.update({
      where: { email },
      data: safeUpdate,
    })
  }

  // Brand-new users creating an agency receive AGENCY_OWNER; otherwise start at lowest privilege.
  const initialRole: Role =
    newUser.role === "AGENCY_OWNER" ? "AGENCY_OWNER" : "SUBACCOUNT_USER"

  const userData = await db.user.create({
    data: {
      id: clerkUser.id,
      avatarUrl: clerkUser.imageUrl,
      email,
      name: newUser.name?.trim() || displayName,
      role: initialRole,
    },
  })

  const clerk = await clerkClient()
  await clerk.users.updateUserMetadata(clerkUser.id, {
    privateMetadata: {
      role: initialRole,
    },
  })

  return userData
}

export const upsertAgency = async (agency: Agency, _price?: Plan) => {
  if (!agency.companyEmail) return null
  const { email, dbUser } = await requireAuthenticatedUser()

  const existing = agency.id
    ? await db.agency.findUnique({ where: { id: agency.id } })
    : null

  if (existing) {
    if (!dbUser || dbUser.agencyId !== existing.id || !ADMIN_ROLES.includes(dbUser.role)) {
      throw new Error("Forbidden")
    }

    const updated = await db.agency.update({
      where: { id: existing.id },
      data: {
        name: agency.name,
        agencyLogo: agency.agencyLogo,
        companyEmail: agency.companyEmail,
        companyPhone: agency.companyPhone,
        whiteLabel: agency.whiteLabel,
        address: agency.address,
        city: agency.city,
        zipCode: agency.zipCode,
        state: agency.state,
        country: agency.country,
        goal: typeof agency.goal === "number" && agency.goal >= 1 ? agency.goal : existing.goal,
      },
    })
    revalidatePath(`/agency/${updated.id}`)
    revalidatePath(`/agency/${updated.id}/settings`)
    return updated
  }

  if (dbUser?.agencyId) {
    throw new Error("User already belongs to an agency workspace")
  }

  const agencyId = agency.id || v4()

  const created = await db.agency.create({
    data: {
      id: agencyId,
      customerId: agency.customerId || v4(),
      connectAccountId: "",
      name: agency.name,
      agencyLogo: agency.agencyLogo,
      companyEmail: agency.companyEmail,
      companyPhone: agency.companyPhone,
      whiteLabel: Boolean(agency.whiteLabel),
      address: agency.address,
      city: agency.city,
      zipCode: agency.zipCode,
      state: agency.state,
      country: agency.country,
      goal: typeof agency.goal === "number" && agency.goal >= 1 ? agency.goal : 5,
      users: {
        connect: { email },
      },
      SidebarOption: {
        create: [
          {
            name: "Dashboard",
            icon: "category",
            link: `/agency/${agencyId}`,
          },
          {
            name: "Launchpad",
            icon: "clipboardIcon",
            link: `/agency/${agencyId}/launchpad`,
          },
          {
            name: "Billing",
            icon: "payment",
            link: `/agency/${agencyId}/billing`,
          },
          {
            name: "Settings",
            icon: "settings",
            link: `/agency/${agencyId}/settings`,
          },
          {
            name: "Sub Accounts",
            icon: "person",
            link: `/agency/${agencyId}/all-subaccounts`,
          },
          {
            name: "Team",
            icon: "shield",
            link: `/agency/${agencyId}/team`,
          },
        ],
      },
    },
  })

  revalidatePath("/agency")
  revalidatePath(`/agency/${created.id}`)
  return created
}

export const getNotificationAndUser = async (agencyId: string) => {
  const { dbUser } = await requireAgencyAccess(agencyId, [])

  const isAdmin = ADMIN_ROLES.includes(dbUser.role)
  const allowedSubaccountIds = dbUser.Permissions.filter((p) => p.access).map(
    (p) => p.subAccountId
  )

  return db.notification.findMany({
    where: isAdmin
      ? { agencyId }
      : {
          agencyId,
          OR: [{ subAccountId: null }, { subAccountId: { in: allowedSubaccountIds } }],
        },
    include: { User: true },
    orderBy: {
      createdAt: "desc",
    },
    take: 25,
  })
}

export const upsertSubAccount = async (subAccount: SubAccount) => {
  if (!subAccount.companyEmail || !subAccount.agencyId) return null

  const { dbUser } = await requireAgencyAccess(subAccount.agencyId, ADMIN_ROLES)

  const [existing, agency, agencyUsers] = await Promise.all([
    subAccount.id
      ? db.subAccount.findUnique({ where: { id: subAccount.id } })
      : Promise.resolve(null),
    db.agency.findUnique({
      where: { id: subAccount.agencyId },
      include: {
        Subscription: true,
        SubAccount: { select: { id: true } },
      },
    }),
    db.user.findMany({
      where: {
        agencyId: subAccount.agencyId,
        role: { in: ADMIN_ROLES },
      },
      select: { id: true, email: true },
    }),
  ])

  if (existing) {
    if (existing.agencyId !== subAccount.agencyId) {
      throw new Error("Forbidden")
    }

    const updated = await db.subAccount.update({
      where: { id: existing.id },
      data: {
        name: subAccount.name,
        subAccountLogo: subAccount.subAccountLogo,
        companyEmail: subAccount.companyEmail,
        companyPhone: subAccount.companyPhone,
        address: subAccount.address,
        city: subAccount.city,
        zipCode: subAccount.zipCode,
        state: subAccount.state,
        country: subAccount.country,
        goal: typeof subAccount.goal === "number" ? subAccount.goal : existing.goal,
      },
    })

    await writeActivityNotification({
      agencyId: subAccount.agencyId,
      description: `${dbUser.name} | updated subaccount | ${updated.name}`,
      subaccountId: updated.id,
      actorUserId: dbUser.id,
      actorName: dbUser.name,
    })

    revalidatePath(`/agency/${subAccount.agencyId}/all-subaccounts`)
    revalidatePath(`/agency/${subAccount.agencyId}`)
    revalidatePath(`/subaccount/${updated.id}`)
    return updated
  }

  if (!agency) {
    throw new Error("Agency not found")
  }

  const limits = getActiveSubscriptionLimits(agency.Subscription)
  if (agency.SubAccount.length >= limits.subaccountLimit) {
    throw new Error(
      `Your current plan allows up to ${limits.subaccountLimit} subaccounts. Upgrade your plan in billing.`
    )
  }

  const subAccountId = subAccount.id || v4()

  const response = await db.subAccount.create({
    data: {
      id: subAccountId,
      name: subAccount.name,
      subAccountLogo: subAccount.subAccountLogo,
      companyEmail: subAccount.companyEmail,
      companyPhone: subAccount.companyPhone,
      address: subAccount.address,
      city: subAccount.city,
      zipCode: subAccount.zipCode,
      state: subAccount.state,
      country: subAccount.country,
      agencyId: subAccount.agencyId,
      connectAccountId: "",
      goal: typeof subAccount.goal === "number" ? subAccount.goal : 5,
      Pipeline: {
        create: { name: "Lead Cycle" },
      },
      SidebarOption: {
        create: [
          {
            name: "Launchpad",
            icon: "clipboardIcon",
            link: `/subaccount/${subAccountId}/launchpad`,
          },
          {
            name: "Settings",
            icon: "settings",
            link: `/subaccount/${subAccountId}/settings`,
          },
          {
            name: "Funnels",
            icon: "pipelines",
            link: `/subaccount/${subAccountId}/funnels`,
          },
          {
            name: "Media",
            icon: "database",
            link: `/subaccount/${subAccountId}/media`,
          },
          {
            name: "Pipelines",
            icon: "flag",
            link: `/subaccount/${subAccountId}/pipelines`,
          },
          {
            name: "Contacts",
            icon: "person",
            link: `/subaccount/${subAccountId}/contacts`,
          },
          {
            name: "Dashboard",
            icon: "category",
            link: `/subaccount/${subAccountId}`,
          },
        ],
      },
    },
  })

  await Promise.all([
    agencyUsers.length > 0
      ? db.permissions.createMany({
          data: agencyUsers.map((user) => ({
            access: true,
            email: user.email,
            userId: user.id,
            subAccountId: response.id,
          })),
          skipDuplicates: true,
        })
      : Promise.resolve(null),
    writeActivityNotification({
      agencyId: subAccount.agencyId,
      description: `${dbUser.name} | created subaccount | ${response.name}`,
      subaccountId: response.id,
      actorUserId: dbUser.id,
      actorName: dbUser.name,
    }),
  ])

  revalidatePath(`/agency/${subAccount.agencyId}/all-subaccounts`)
  revalidatePath(`/agency/${subAccount.agencyId}`)
  return response
}

export const getUserPermissions = async (userId: string) => {
  const { dbUser } = await requireAuthenticatedUser()
  if (!dbUser) throw new Error("Forbidden")

  const target = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      agencyId: true,
      Permissions: { include: { SubAccount: true } },
    },
  })

  if (!target) return null

  const isSelf = target.id === dbUser.id
  const isSameAgencyAdmin =
    Boolean(dbUser.agencyId) &&
    target.agencyId === dbUser.agencyId &&
    ADMIN_ROLES.includes(dbUser.role)

  if (!isSelf && !isSameAgencyAdmin) {
    throw new Error("Forbidden")
  }

  return { Permissions: target.Permissions }
}

export const updateUser = async (user: Partial<User>) => {
  const { dbUser } = await requireAuthenticatedUser()
  if (!dbUser) throw new Error("Forbidden")

  const target = user.id
    ? await db.user.findUnique({ where: { id: user.id } })
    : user.email
      ? await db.user.findUnique({ where: { email: user.email } })
      : null

  if (!target) throw new Error("User not found")

  const isSelf = target.id === dbUser.id
  const isSameAgencyAdmin =
    Boolean(dbUser.agencyId) &&
    target.agencyId === dbUser.agencyId &&
    ADMIN_ROLES.includes(dbUser.role)

  if (!isSelf && !isSameAgencyAdmin) {
    throw new Error("Forbidden")
  }

  const updateData: Prisma.UserUpdateInput = {}
  if (typeof user.name === "string" && user.name.trim()) {
    updateData.name = user.name.trim()
  }
  if (typeof user.avatarUrl === "string") {
    updateData.avatarUrl = user.avatarUrl
  }

  // Only an owner/admin may change a non-owner teammate's role inside their agency.
  let updatedRole = target.role
  if (
    user.role &&
    user.role !== target.role &&
    ADMIN_ROLES.includes(dbUser.role) &&
    target.role !== "AGENCY_OWNER"
  ) {
    if (user.role === "AGENCY_OWNER" && dbUser.role !== "AGENCY_OWNER") {
      throw new Error("Only the agency owner can transfer owner privileges")
    }
    updateData.role = user.role
    updatedRole = user.role
  }

  const response = await db.user.update({
    where: { id: target.id },
    data: updateData,
  })

  if (updateData.role) {
    const clerk = await clerkClient()
    await clerk.users.updateUserMetadata(response.id, {
      privateMetadata: {
        role: updatedRole,
      },
    })
  }

  if (response.agencyId) {
    revalidatePath(`/agency/${response.agencyId}/team`)
    revalidatePath(`/agency/${response.agencyId}/settings`)
  }
  return response
}

export const changeUserPermissions = async (
  permissionId: string | undefined,
  userEmail: string,
  subAccountId: string,
  permission: boolean
) => {
  try {
    const { dbUser } = await requireAuthenticatedUser()
    if (!dbUser || !dbUser.agencyId || !ADMIN_ROLES.includes(dbUser.role)) {
      throw new Error("Forbidden")
    }

    const [targetUser, subAccount] = await Promise.all([
      db.user.findUnique({ where: { email: userEmail } }),
      db.subAccount.findUnique({ where: { id: subAccountId } }),
    ])

    if (
      !targetUser ||
      !subAccount ||
      targetUser.agencyId !== dbUser.agencyId ||
      subAccount.agencyId !== dbUser.agencyId
    ) {
      throw new Error("Forbidden")
    }

    const existing = await db.permissions.findFirst({
      where: {
        userId: targetUser.id,
        subAccountId,
      },
    })

    if (existing) {
      return db.permissions.update({
        where: { id: existing.id },
        data: { access: permission },
      })
    }

    return db.permissions.create({
      data: {
        id: permissionId || v4(),
        access: permission,
        email: targetUser.email,
        subAccountId,
        userId: targetUser.id,
      },
    })
  } catch (error) {
    console.error("Could not change permission:", error)
    return null
  }
}

export const getSubaccountDetails = async (subaccountId: string) => {
  const { subaccount } = await requireSubaccountAccess(subaccountId)
  return subaccount
}

export const deleteSubAccount = async (subaccountId: string) => {
  const { dbUser, subaccount } = await requireSubaccountAccess(subaccountId)
  if (!ADMIN_ROLES.includes(dbUser.role)) {
    throw new Error("Forbidden")
  }

  const [deleted] = await Promise.all([
    db.subAccount.delete({
      where: { id: subaccountId },
    }),
    writeActivityNotification({
      agencyId: subaccount.agencyId,
      description: `Deleted a subaccount | ${subaccount.name}`,
      actorUserId: dbUser.id,
      actorName: dbUser.name,
    }),
  ])

  revalidatePath(`/agency/${subaccount.agencyId}/all-subaccounts`)
  revalidatePath(`/agency/${subaccount.agencyId}`)
  return deleted
}

export const deleteUser = async (userId: string) => {
  const { dbUser } = await requireAuthenticatedUser()
  if (!dbUser || !dbUser.agencyId || !ADMIN_ROLES.includes(dbUser.role)) {
    throw new Error("Forbidden")
  }

  const targetUser = await db.user.findUnique({ where: { id: userId } })
  if (!targetUser || targetUser.agencyId !== dbUser.agencyId) {
    throw new Error("User not found")
  }
  if (targetUser.id === dbUser.id || targetUser.role === "AGENCY_OWNER") {
    throw new Error("Cannot delete this workspace account")
  }

  const clerk = await clerkClient()
  await clerk.users.updateUserMetadata(userId, {
    privateMetadata: {
      role: undefined,
    },
  })

  const deleted = await db.user.delete({ where: { id: userId } })
  revalidatePath(`/agency/${dbUser.agencyId}/team`)
  revalidatePath(`/agency/${dbUser.agencyId}`)
  return deleted
}

export const getUser = async (id: string) => {
  const { dbUser } = await requireAuthenticatedUser()
  if (!dbUser) throw new Error("Forbidden")

  const target = await db.user.findUnique({
    where: { id },
  })

  if (!target) return null
  if (
    target.id !== dbUser.id &&
    (!dbUser.agencyId ||
      target.agencyId !== dbUser.agencyId ||
      !ADMIN_ROLES.includes(dbUser.role))
  ) {
    throw new Error("Forbidden")
  }

  return target
}

export const sendInvitation = async (role: Role, email: string, agencyId: string) => {
  const { dbUser } = await requireAgencyAccess(agencyId, ADMIN_ROLES)
  if (role === "AGENCY_OWNER") {
    throw new Error("Cannot invite as agency owner")
  }

  const normalizedEmail = email.trim().toLowerCase()
  const [existingMember, agency, memberCount, pendingInvitesCount, existingInvite] =
    await Promise.all([
      db.user.findUnique({ where: { email: normalizedEmail } }),
      db.agency.findUnique({
        where: { id: agencyId },
        include: { Subscription: true },
      }),
      db.user.count({ where: { agencyId } }),
      db.invitation.count({ where: { agencyId, status: "PENDING" } }),
      db.invitation.findUnique({ where: { email: normalizedEmail } }),
    ])

  if (existingMember?.agencyId === agencyId) {
    throw new Error("This email already belongs to a member in your agency.")
  }

  const limits = getActiveSubscriptionLimits(agency?.Subscription)
  if (memberCount + pendingInvitesCount >= limits.teamSeatLimit) {
    throw new Error(
      `Your plan allows up to ${limits.teamSeatLimit} seats including pending invites.`
    )
  }

  if (existingInvite && existingInvite.status === "PENDING") {
    throw new Error("A pending invitation already exists for this email.")
  }

  const clerk = await clerkClient()
  const baseRedirect = process.env.NEXT_PUBLIC_URL?.trim()
  await clerk.invitations.createInvitation({
    emailAddress: normalizedEmail,
    ...(baseRedirect ? { redirectUrl: baseRedirect } : {}),
    publicMetadata: {
      throughInvitation: true,
      role,
    },
  })

  const invitationRecord = await db.invitation.upsert({
    where: { email: normalizedEmail },
    update: { agencyId, role, status: "PENDING" },
    create: { email: normalizedEmail, agencyId, role, status: "PENDING" },
  })

  await writeActivityNotification({
    agencyId,
    description: `Invited ${invitationRecord.email}`,
    actorUserId: dbUser.id,
    actorName: dbUser.name,
  })

  revalidatePath(`/agency/${agencyId}/team`)
  return invitationRecord
}

export const getMedia = async (subaccountId: string) => {
  await requireSubaccountAccess(subaccountId)
  return db.subAccount.findUnique({
    where: { id: subaccountId },
    include: { Media: true },
  })
}

export const createMedia = async (
  subaccountId: string,
  mediafile: CreateMediaType
) => {
  await requireSubaccountAccess(subaccountId)
  return db.media.create({
    data: {
      link: mediafile.link,
      name: mediafile.name,
      subAccountId: subaccountId,
    },
  })
}

export const deleteMedia = async (mediaId: string) => {
  const media = await db.media.findUnique({ where: { id: mediaId } })
  if (!media) throw new Error("Media file not found")
  await requireSubaccountAccess(media.subAccountId)

  return db.media.delete({
    where: { id: mediaId },
  })
}

export const getPipeLineDetails = async (pipelineId: string) => {
  const pipeline = await db.pipeline.findUnique({
    where: { id: pipelineId },
  })
  if (!pipeline) return null
  await requireSubaccountAccess(pipeline.subAccountId)
  return pipeline
}

export const getPipelineDetails = getPipeLineDetails

export const getLanesWithTicketAndTags = async (pipelineId: string) => {
  const pipeline = await db.pipeline.findUnique({
    where: { id: pipelineId },
  })
  if (!pipeline) return []
  await requireSubaccountAccess(pipeline.subAccountId)

  return db.lane.findMany({
    where: { pipelineId },
    orderBy: { order: "asc" },
    include: {
      Tickets: {
        orderBy: { order: "asc" },
        include: {
          Tags: true,
          Assigned: true,
          Customer: true,
        },
      },
    },
  })
}

export const upsertFunnel = async (
  subaccountId: string,
  funnel: z.infer<typeof CreateFunnelFormSchema> & { liveProducts: string },
  funnelId: string
) => {
  const { subaccount } = await requireSubaccountAccess(subaccountId)

  const existing = funnelId
    ? await db.funnel.findUnique({ where: { id: funnelId } })
    : null

  if (existing) {
    if (existing.subAccountId !== subaccountId) {
      throw new Error("Forbidden")
    }
    return db.funnel.update({
      where: { id: existing.id },
      data: {
        name: funnel.name,
        description: funnel.description,
        subDomainName: funnel.subDomainName,
        favicon: funnel.favicon,
        liveProducts: funnel.liveProducts,
      },
    })
  }

  const limits = getActiveSubscriptionLimits(subaccount.Agency?.Subscription)
  const currentFunnels = await db.funnel.count({
    where: { subAccountId: subaccountId },
  })
  if (currentFunnels >= limits.funnelLimit) {
    throw new Error(
      `Your current plan allows up to ${limits.funnelLimit} funnel(s) per subaccount.`
    )
  }

  return db.funnel.create({
    data: {
      id: funnelId || v4(),
      name: funnel.name,
      description: funnel.description,
      subDomainName: funnel.subDomainName,
      favicon: funnel.favicon,
      liveProducts: funnel.liveProducts,
      subAccountId: subaccountId,
    },
  })
}

export const upsertPipeline = async (
  pipeline: Prisma.PipelineUncheckedCreateWithoutLaneInput
) => {
  if (!pipeline.subAccountId) throw new Error("Subaccount ID is required")
  await requireSubaccountAccess(pipeline.subAccountId)

  const existing = pipeline.id
    ? await db.pipeline.findUnique({ where: { id: pipeline.id } })
    : null

  if (existing) {
    if (existing.subAccountId !== pipeline.subAccountId) {
      throw new Error("Forbidden")
    }
    return db.pipeline.update({
      where: { id: existing.id },
      data: { name: pipeline.name },
    })
  }

  return db.pipeline.create({
    data: {
      id: pipeline.id || v4(),
      name: pipeline.name,
      subAccountId: pipeline.subAccountId,
    },
  })
}

export const deletePipeline = async (pipelineId: string) => {
  const pipeline = await db.pipeline.findUnique({ where: { id: pipelineId } })
  if (!pipeline) throw new Error("Pipeline not found")
  await requireSubaccountAccess(pipeline.subAccountId)

  return db.pipeline.delete({
    where: { id: pipelineId },
  })
}

export const updateLanesOrder = async (lanes: Lane[]) => {
  if (!lanes.length) return
  try {
    const pipeline = await db.pipeline.findUnique({
      where: { id: lanes[0].pipelineId },
    })
    if (!pipeline) return
    await requireSubaccountAccess(pipeline.subAccountId)

    const updateTrans = lanes.map((lane) =>
      db.lane.update({
        where: {
          id: lane.id,
          pipelineId: pipeline.id,
        },
        data: {
          order: lane.order,
        },
      })
    )
    await db.$transaction(updateTrans)
  } catch (error) {
    console.error("Could not update lanes order:", error)
  }
}

export const updateTicketsOrder = async (Tickets: Ticket[]) => {
  if (!Tickets.length) return
  try {
    const firstLane = await db.lane.findUnique({
      where: { id: Tickets[0].laneId },
      include: { Pipeline: true },
    })
    if (!firstLane) return
    await requireSubaccountAccess(firstLane.Pipeline.subAccountId)

    const allowedLanes = await db.lane.findMany({
      where: { pipelineId: firstLane.pipelineId },
      select: { id: true },
    })
    const allowedLaneIds = new Set(allowedLanes.map((l) => l.id))

    const updateTrans = Tickets.filter((t) => allowedLaneIds.has(t.laneId)).map(
      (ticket) =>
        db.ticket.update({
          where: { id: ticket.id },
          data: {
            order: ticket.order,
            laneId: ticket.laneId,
          },
        })
    )
    await db.$transaction(updateTrans)
  } catch (error) {
    console.error("Could not update tickets order:", error)
  }
}

export const upsertLane = async (lane: Prisma.LaneUncheckedCreateInput) => {
  const pipeline = await db.pipeline.findUnique({
    where: { id: lane.pipelineId },
  })
  if (!pipeline) throw new Error("Pipeline not found")
  await requireSubaccountAccess(pipeline.subAccountId)

  let order: number
  if (!lane.order) {
    const lanes = await db.lane.findMany({
      where: { pipelineId: lane.pipelineId },
    })
    order = lanes.length
  } else {
    order = lane.order
  }

  const existing = lane.id
    ? await db.lane.findUnique({ where: { id: lane.id } })
    : null

  if (existing) {
    if (existing.pipelineId !== pipeline.id) {
      throw new Error("Forbidden")
    }
    return db.lane.update({
      where: { id: existing.id },
      data: { name: lane.name, order },
    })
  }

  return db.lane.create({
    data: {
      id: lane.id || v4(),
      name: lane.name,
      pipelineId: pipeline.id,
      order,
    },
  })
}

export const deleteLane = async (laneId: string) => {
  const lane = await db.lane.findUnique({
    where: { id: laneId },
    include: { Pipeline: true },
  })
  if (!lane) throw new Error("Lane not found")
  await requireSubaccountAccess(lane.Pipeline.subAccountId)

  return db.lane.delete({
    where: { id: laneId },
  })
}

export const getTicketsWithTags = async (pipelineId: string) => {
  const pipeline = await db.pipeline.findUnique({ where: { id: pipelineId } })
  if (!pipeline) return []
  await requireSubaccountAccess(pipeline.subAccountId)

  return db.ticket.findMany({
    where: {
      Lane: { pipelineId },
    },
    include: { Tags: true, Assigned: true, Customer: true },
  })
}

export const _getTicketsWithAllRelations = async (laneId: string) => {
  const lane = await db.lane.findUnique({
    where: { id: laneId },
    include: { Pipeline: true },
  })
  if (!lane) return []
  await requireSubaccountAccess(lane.Pipeline.subAccountId)

  return db.ticket.findMany({
    where: { laneId },
    include: {
      Assigned: true,
      Customer: true,
      Lane: true,
      Tags: true,
    },
  })
}

export const getSubAccountTeamMembers = async (subaccountId: string) => {
  await requireSubaccountAccess(subaccountId)

  return db.user.findMany({
    where: {
      Agency: {
        SubAccount: {
          some: { id: subaccountId },
        },
      },
      OR: [
        { role: { in: ADMIN_ROLES } },
        {
          role: "SUBACCOUNT_USER",
          Permissions: {
            some: { subAccountId: subaccountId, access: true },
          },
        },
      ],
    },
  })
}

export const searchContacts = async (searchTerms: string, subaccountId?: string) => {
  const { dbUser } = await requireAuthenticatedUser()
  if (!dbUser || !dbUser.agencyId) {
    return []
  }

  if (subaccountId) {
    await requireSubaccountAccess(subaccountId)
    return db.contact.findMany({
      where: {
        subAccountId: subaccountId,
        name: { contains: searchTerms },
      },
    })
  }

  const allowedIds = ADMIN_ROLES.includes(dbUser.role)
    ? dbUser.Agency?.SubAccount.map((s) => s.id) || []
    : dbUser.Permissions.filter((p) => p.access).map((p) => p.subAccountId)

  return db.contact.findMany({
    where: {
      subAccountId: { in: allowedIds },
      name: { contains: searchTerms },
    },
  })
}

export const upsertTicket = async (
  ticket: Prisma.TicketUncheckedCreateInput,
  tags: Tag[]
) => {
  const lane = await db.lane.findUnique({
    where: { id: ticket.laneId },
    include: { Pipeline: true },
  })
  if (!lane) throw new Error("Lane not found")
  await requireSubaccountAccess(lane.Pipeline.subAccountId)

  let order: number
  if (!ticket.order) {
    const tickets = await db.ticket.findMany({
      where: { laneId: ticket.laneId },
    })
    order = tickets.length
  } else {
    order = ticket.order
  }

  const assignedUserId = ticket.assignedUserId?.trim() ? ticket.assignedUserId : null
  const customerId = ticket.customerId?.trim() ? ticket.customerId : null
  const tagIds = tags.map((t) => ({ id: t.id }))

  const existing = ticket.id
    ? await db.ticket.findUnique({
        where: { id: ticket.id },
        include: { Lane: { include: { Pipeline: true } } },
      })
    : null

  if (existing) {
    if (existing.Lane.Pipeline.subAccountId !== lane.Pipeline.subAccountId) {
      throw new Error("Forbidden")
    }
    return db.ticket.update({
      where: { id: existing.id },
      data: {
        name: ticket.name,
        description: ticket.description,
        value: ticket.value,
        laneId: ticket.laneId,
        assignedUserId,
        customerId,
        order,
        Tags: { set: tagIds },
      },
      include: {
        Assigned: true,
        Customer: true,
        Tags: true,
        Lane: true,
      },
    })
  }

  return db.ticket.create({
    data: {
      id: ticket.id || v4(),
      name: ticket.name,
      description: ticket.description,
      value: ticket.value,
      laneId: ticket.laneId,
      assignedUserId,
      customerId,
      order,
      Tags: { connect: tagIds },
    },
    include: {
      Assigned: true,
      Customer: true,
      Tags: true,
      Lane: true,
    },
  })
}

export const deleteTicket = async (ticketId: string) => {
  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    include: { Lane: { include: { Pipeline: true } } },
  })
  if (!ticket) throw new Error("Ticket not found")
  await requireSubaccountAccess(ticket.Lane.Pipeline.subAccountId)

  return db.ticket.delete({
    where: { id: ticketId },
  })
}

export const deleteTag = async (tagId: string) => {
  const tag = await db.tag.findUnique({ where: { id: tagId } })
  if (!tag) throw new Error("Tag not found")
  await requireSubaccountAccess(tag.subAccountId)

  return db.tag.delete({ where: { id: tagId } })
}

export const getTagsForSubaccount = async (subaccountId: string) => {
  await requireSubaccountAccess(subaccountId)
  return db.subAccount.findUnique({
    where: { id: subaccountId },
    select: { Tags: true },
  })
}

export const upsertTag = async (
  subaccountId: string,
  tag: Prisma.TagUncheckedCreateInput
) => {
  await requireSubaccountAccess(subaccountId)

  const existing = tag.id
    ? await db.tag.findUnique({ where: { id: tag.id } })
    : null

  if (existing) {
    if (existing.subAccountId !== subaccountId) {
      throw new Error("Forbidden")
    }
    return db.tag.update({
      where: { id: existing.id },
      data: { name: tag.name, color: tag.color },
    })
  }

  return db.tag.create({
    data: {
      id: tag.id || v4(),
      name: tag.name,
      color: tag.color,
      subAccountId: subaccountId,
    },
  })
}

export const upsertContact = async (contact: Prisma.ContactUncheckedCreateInput) => {
  if (!contact.subAccountId) throw new Error("Subaccount ID is required")
  await requireSubaccountAccess(contact.subAccountId)

  const existing = contact.id
    ? await db.contact.findUnique({ where: { id: contact.id } })
    : null

  if (existing) {
    if (existing.subAccountId !== contact.subAccountId) {
      throw new Error("Forbidden")
    }
    return db.contact.update({
      where: { id: existing.id },
      data: { name: contact.name, email: contact.email },
    })
  }

  return db.contact.create({
    data: {
      id: contact.id || v4(),
      name: contact.name,
      email: contact.email,
      subAccountId: contact.subAccountId,
    },
  })
}

export const submitPublicFunnelLead = async ({
  name,
  email,
  subAccountId,
  funnelId,
}: {
  name: string
  email: string
  subAccountId: string
  funnelId: string
}) => {
  const funnel = await db.funnel.findFirst({
    where: {
      id: funnelId,
      subAccountId,
      published: true,
    },
  })

  if (!funnel) {
    throw new Error("Funnel is not accepting submissions")
  }

  const normalizedEmail = email.trim().toLowerCase()
  const existing = await db.contact.findFirst({
    where: { subAccountId, email: normalizedEmail },
  })

  const contact = existing
    ? await db.contact.update({
        where: { id: existing.id },
        data: { name: name.trim() },
      })
    : await db.contact.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          subAccountId,
        },
      })

  const owner = await db.user.findFirst({
    where: { agencyId: (await db.subAccount.findUnique({ where: { id: subAccountId } }))?.agencyId },
    select: { id: true, name: true },
  })
  if (owner) {
    await writeActivityNotification({
      subaccountId: subAccountId,
      description: `A new contact signed up | ${contact.name}`,
      actorUserId: owner.id,
      actorName: contact.name,
    })
  }

  return contact
}

export const getFunnels = async (subacountId: string) => {
  await requireSubaccountAccess(subacountId)
  return db.funnel.findMany({
    where: { subAccountId: subacountId },
    include: { FunnelPages: true },
  })
}

export const getFunnel = async (funnelId: string) => {
  const funnel = await db.funnel.findUnique({
    where: { id: funnelId },
    include: {
      FunnelPages: {
        orderBy: { order: "asc" },
      },
    },
  })
  if (!funnel) return null

  const authUser = await currentUser()
  if (authUser) {
    await requireSubaccountAccess(funnel.subAccountId)
    return funnel
  }

  // Only expose published funnel structure to public visitors for step navigation.
  if (!funnel.published) {
    return null
  }
  return funnel
}

export const upsertFunnelPage = async (
  subaccountId: string,
  funnelPage: UpsertFunnelPage,
  funnelId: string
) => {
  if (!subaccountId || !funnelId) return
  await requireSubaccountAccess(subaccountId)

  const funnel = await db.funnel.findUnique({ where: { id: funnelId } })
  if (!funnel || funnel.subAccountId !== subaccountId) {
    throw new Error("Forbidden")
  }

  const existing = funnelPage.id
    ? await db.funnelPage.findUnique({ where: { id: funnelPage.id } })
    : null

  const response = existing
    ? await db.funnelPage.update({
        where: { id: existing.id },
        data: {
          name: funnelPage.name,
          pathName: funnelPage.pathName,
          order: funnelPage.order,
          previewImage: funnelPage.previewImage,
          ...(funnelPage.content !== undefined ? { content: funnelPage.content } : {}),
        },
      })
    : await db.funnelPage.create({
        data: {
          id: funnelPage.id || v4(),
          name: funnelPage.name || "Untitled page",
          pathName: funnelPage.pathName || "",
          order: funnelPage.order ?? 0,
          previewImage: funnelPage.previewImage,
          content: funnelPage.content
            ? funnelPage.content
            : JSON.stringify([
                {
                  content: [],
                  id: "__body",
                  name: "Body",
                  styles: { backgroundColor: "white" },
                  type: "__body",
                },
              ]),
          funnelId,
        },
      })

  revalidatePath(`/subaccount/${subaccountId}/funnels/${funnelId}`, "page")
  return response
}

export const deleteFunnelePage = async (funnelPageId: string) => {
  const page = await db.funnelPage.findUnique({
    where: { id: funnelPageId },
    include: { Funnel: true },
  })
  if (!page) throw new Error("Funnel page not found")
  await requireSubaccountAccess(page.Funnel.subAccountId)

  return db.funnelPage.delete({ where: { id: funnelPageId } })
}

export const getFunnelPageDetails = async (funnelPageId: string) => {
  const page = await db.funnelPage.findUnique({
    where: { id: funnelPageId },
    include: { Funnel: true },
  })
  if (!page) return null
  await requireSubaccountAccess(page.Funnel.subAccountId)
  return page
}

export const getDomainContent = async (subDomainName: string) => {
  const response = await db.funnel.findFirst({
    where: {
      subDomainName,
      published: true,
    },
    include: {
      FunnelPages: {
        orderBy: { order: "asc" },
      },
    },
  })
  return response
}

export const getPipelines = async (subaccountId: string) => {
  await requireSubaccountAccess(subaccountId)
  return db.pipeline.findMany({
    where: { subAccountId: subaccountId },
    include: {
      Lane: {
        include: { Tickets: true },
      },
    },
  })
}

export const deleteFunnel = async (funnelId: string) => {
  const funnel = await db.funnel.findUnique({ where: { id: funnelId } })
  if (!funnel) throw new Error("Funnel not found")
  await requireSubaccountAccess(funnel.subAccountId)

  return db.funnel.delete({
    where: { id: funnelId },
  })
}
