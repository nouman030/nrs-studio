import InfoBar from '@/components/global/infobar'
import Sidebar from '@/components/sidebar'
import Unauthorized from '@/components/unauthorized'
import {
  getAuthUserDetails,
  getNotificationAndUser,
  verifyAndAcceptInvitation,
} from '@/lib/queries'
import { currentUser } from '@clerk/nextjs/server'
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Role } from '@prisma/client'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
  children: React.ReactNode
<<<<<<< HEAD
  params: Promise<{ subaccountId: string }>
=======
  params: { subaccountId: string }
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

const SubaccountLayout = async ({ children, params }: Props) => {
  const Pr = await params
  const agencyId = await verifyAndAcceptInvitation()
  if (!agencyId) return <Unauthorized />
  const user = await currentUser()
  if (!user) {
    return redirect('/')
  }

  let notifications: any = []
<<<<<<< HEAD
  let subaccountName = 'Client workspace'
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  if (!user.privateMetadata.role) {
    return <Unauthorized />
  } else {
    const allPermissions = await getAuthUserDetails()
    const hasPermission = allPermissions?.Permissions.find(
      (permissions) =>
        permissions.access && permissions.subAccountId === Pr.subaccountId
    )
    if (!hasPermission) {
      return <Unauthorized />
    }

<<<<<<< HEAD
    const activeSubaccount = allPermissions?.Agency?.SubAccount.find(
      (s) => s.id === Pr.subaccountId
    )
    if (activeSubaccount?.name) {
      subaccountName = activeSubaccount.name
    }

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    const allNotifications = await getNotificationAndUser(agencyId)

    if (
      user.privateMetadata.role === 'AGENCY_ADMIN' ||
      user.privateMetadata.role === 'AGENCY_OWNER'
    ) {
      notifications = allNotifications
    } else {
      const filteredNoti = allNotifications?.filter(
        (item) => item.subAccountId === Pr.subaccountId
      )
      if (filteredNoti) notifications = filteredNoti
    }
  }

  return (
<<<<<<< HEAD
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <Sidebar id={Pr.subaccountId} type="subaccount" />

      <div className="md:pl-[280px]">
        <InfoBar
          notifications={notifications}
          role={user.privateMetadata.role as Role}
          subAccountId={Pr.subaccountId}
          workspaceLabel={`Subaccount · ${subaccountName}`}
=======
    <div className="h-screen overflow-hidden">
      <Sidebar
        id={Pr.subaccountId}
        type="subaccount"
      />

      <div className="md:pl-[300px]">
        <InfoBar
          notifications={notifications}
          role={user.privateMetadata.role as Role}
          subAccountId={Pr.subaccountId as string}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        />
        <div className="relative">{children}</div>
      </div>
    </div>
  )
<<<<<<< HEAD
}
=======
} 
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

export default SubaccountLayout
