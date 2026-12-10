import InfoBar from '@/components/global/infobar'
import Sidebar from '@/components/sidebar'
import Unauthorized from '@/components/unauthorized'
import {
  getAuthUserDetails,
  getNotificationAndUser,
  verifyAndAcceptInvitation,
} from '@/lib/queries'
import { currentUser } from '@clerk/nextjs/server'
import { Role } from '@prisma/client'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
  children: React.ReactNode
  params: Promise<{ subaccountId: string }>
}

const SubaccountLayout = async ({ children, params }: Props) => {
  const Pr = await params
  const agencyId = await verifyAndAcceptInvitation()
  if (!agencyId) return <Unauthorized />
  const user = await currentUser()
  if (!user) {
    return redirect('/agency/sign-in')
  }

  let notifications: any = []
  let subaccountName = 'Client workspace'

  const allPermissions = await getAuthUserDetails()
  if (!allPermissions || allPermissions.agencyId !== agencyId) {
    return <Unauthorized />
  }

  const effectiveRole = (allPermissions.role || user.privateMetadata?.role) as Role | undefined
  if (!effectiveRole) {
    return <Unauthorized />
  }

  const activeSubaccount = allPermissions.Agency?.SubAccount.find(
    (s) => s.id === Pr.subaccountId
  )
  if (!activeSubaccount) {
    return <Unauthorized />
  }

  const isAgencyAdmin =
    effectiveRole === 'AGENCY_ADMIN' || effectiveRole === 'AGENCY_OWNER'
  const hasPermission =
    isAgencyAdmin ||
    Boolean(
      allPermissions.Permissions.find(
        (permissions) =>
          permissions.access && permissions.subAccountId === Pr.subaccountId
      )
    )

  if (!hasPermission) {
    return <Unauthorized />
  }

  subaccountName = activeSubaccount.name || 'Client workspace'

  const allNotifications = await getNotificationAndUser(agencyId)

  if (isAgencyAdmin) {
    notifications = allNotifications
  } else {
    const filteredNoti = allNotifications?.filter(
      (item) => item.subAccountId === Pr.subaccountId
    )
    if (filteredNoti) notifications = filteredNoti
  }

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <Sidebar id={Pr.subaccountId} type="subaccount" />

      <div className="md:pl-[280px]">
        <InfoBar
          notifications={notifications}
          role={effectiveRole}
          subAccountId={Pr.subaccountId}
          workspaceLabel={`Subaccount · ${subaccountName}`}
        />
        <div className="relative">{children}</div>
      </div>
    </div>
  )
}

export default SubaccountLayout
