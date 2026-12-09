import BlurPage from '@/components/global/blur-page'
import InfoBar from '@/components/global/infobar'
import Sidebar from '@/components/sidebar'
<<<<<<< HEAD
=======
import Unauthorized from '@/components/unauthorized'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import {
  getNotificationAndUser,
  verifyAndAcceptInvitation,
} from '@/lib/queries'
import { currentUser } from '@clerk/nextjs/server'
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
  children: React.ReactNode
<<<<<<< HEAD
  params: Promise<{ agencyid: string }>
=======
  params: { agencyId: string }
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

const layout = async ({ children, params }: Props) => {
  const agencyId = await verifyAndAcceptInvitation()
  const user = await currentUser()
<<<<<<< HEAD
  const pr = await params

=======
  const pr = await params;
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  if (!user) {
    return redirect('/')
  }

  if (!agencyId) {
    return redirect('/agency')
  }

<<<<<<< HEAD
=======
  // if (
  //   user.privateMetadata.role !== 'AGENCY_OWNER' &&
  //   user.privateMetadata.role !== 'AGENCY_ADMIN'
  // )
  //   return <Unauthorized />

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  let allNoti: any = []
  const notifications = await getNotificationAndUser(agencyId)
  if (notifications) allNoti = notifications

<<<<<<< HEAD
  return (
    <div className="min-h-screen overflow-hidden bg-background text-foreground">
      <Sidebar id={pr.agencyid} type="agency" />
      <div className="md:pl-[280px]">
        <InfoBar
          notifications={allNoti}
          role={allNoti.User?.role}
          workspaceLabel="Agency console"
        />
        <BlurPage>{children}</BlurPage>
=======
 

  return (
    <div className="h-screen overflow-hidden">
      <Sidebar
        id={pr.agencyId}
        type="agency"
      />
      <div className="md:pl-[300px]">
        <InfoBar
          notifications={allNoti}
          role={allNoti.User?.role}
        />
        <div className="relative">
          <BlurPage>{children}</BlurPage>
        </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      </div>
    </div>
  )
}

export default layout
