import BlurPage from '@/components/global/blur-page'
import InfoBar from '@/components/global/infobar'
import Sidebar from '@/components/sidebar'
import Unauthorized from '@/components/unauthorized'
import {
  getAuthUserDetails,
  getNotificationAndUser,
  verifyAndAcceptInvitation,
} from '@/lib/queries'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
  children: React.ReactNode
  params: Promise<{ agencyid: string }>
}

const layout = async ({ children, params }: Props) => {
  const user = await currentUser()
  const pr = await params

  if (!user) {
    return redirect('/agency/sign-in')
  }

  const agencyId = await verifyAndAcceptInvitation()
  if (!agencyId) {
    return redirect('/agency')
  }

  const authUser = await getAuthUserDetails()
  if (!authUser) {
    return redirect('/agency')
  }

  if (
    authUser.role !== 'AGENCY_OWNER' &&
    authUser.role !== 'AGENCY_ADMIN'
  ) {
    return <Unauthorized />
  }

  if (agencyId !== pr.agencyid) {
    return redirect(`/agency/${agencyId}`)
  }

  let allNoti: any = []
  const notifications = await getNotificationAndUser(agencyId)
  if (notifications) allNoti = notifications

  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <Sidebar id={pr.agencyid} type="agency" />
      <div className="md:pl-[280px]">
        <InfoBar
          notifications={allNoti}
          role={authUser.role}
          workspaceLabel="Agency console"
        />
        <BlurPage>{children}</BlurPage>
      </div>
    </div>
  )
}

export default layout
