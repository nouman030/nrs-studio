import BlurPage from '@/components/global/blur-page'
import InfoBar from '@/components/global/infobar'
import Sidebar from '@/components/sidebar'
import Unauthorized from '@/components/unauthorized'
import { getAuthUserDetails, verifyAndAcceptInvitation } from '@/lib/queries'
import {
  getRequestAgencyNotifications,
  getRequestAuthUser,
  getRequestClerkUser,
} from '@/lib/server-data'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
  children: React.ReactNode
  params: Promise<{ agencyid: string }>
}

const layout = async ({ children, params }: Props) => {
  const [pr, clerkUser, initialAuthUser] = await Promise.all([
    params,
    getRequestClerkUser(),
    getRequestAuthUser(),
  ])

  if (!clerkUser) {
    return redirect('/agency/sign-in')
  }

  let authUser = initialAuthUser
  if (!authUser?.agencyId) {
    const joinedAgencyId = await verifyAndAcceptInvitation()
    if (!joinedAgencyId) {
      return redirect('/agency')
    }
    authUser = (await getAuthUserDetails()) ?? null
  }

  if (!authUser || !authUser.agencyId) {
    return redirect('/agency')
  }

  if (
    authUser.role !== 'AGENCY_OWNER' &&
    authUser.role !== 'AGENCY_ADMIN'
  ) {
    return <Unauthorized />
  }

  if (authUser.agencyId !== pr.agencyid) {
    return redirect(`/agency/${authUser.agencyId}`)
  }

  const allowedSubaccountIds = authUser.Permissions.filter((p) => p.access).map(
    (p) => p.subAccountId
  )
  const notifications = await getRequestAgencyNotifications(
    authUser.agencyId,
    authUser.role,
    allowedSubaccountIds
  )

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <Sidebar id={pr.agencyid} type="agency" prefetchedUser={authUser} />
      <div className="md:pl-[280px]">
        <InfoBar
          notifications={notifications || []}
          role={authUser.role}
          workspaceLabel="Agency console"
        />
        <BlurPage>{children}</BlurPage>
      </div>
    </div>
  )
}

export default layout
