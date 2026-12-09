import SubAccountDetails from '@/components/forms/subaccount-details'
import UserDetails from '@/components/forms/user-details'
import BlurPage from '@/components/global/blur-page'
import { db } from '@/lib/db'
import { currentUser } from '@clerk/nextjs/server'

import React from 'react'

type Props = {
<<<<<<< HEAD
  params: Promise<{ subaccountId: string }>
=======
  params: { subaccountId: string }
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

const SubaccountSettingPage = async ({ params }: Props) => {
  const pr =await params
  const authUser = await currentUser()
  if (!authUser) return
  const userDetails = await db.user.findUnique({
    where: {
      email: authUser.emailAddresses[0].emailAddress,
    },
  })
  if (!userDetails) return

  const subAccount = await db.subAccount.findUnique({
    where: { id: pr.subaccountId },
  })
  if (!subAccount) return

  const agencyDetails = await db.agency.findUnique({
    where: { id: subAccount.agencyId },
    include: { SubAccount: true },
  })

  if (!agencyDetails) return
  const subAccounts = await agencyDetails.SubAccount

  return (
    <BlurPage>
<<<<<<< HEAD
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="border-b border-border pb-5">
        <h1 className="heading-2 text-foreground">Subaccount settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update client profile details, logo, and operator permissions.
        </p>
      </div>
      <div className="flex lg:!flex-row flex-col gap-6">
=======
      <div className="flex lg:!flex-row flex-col gap-4">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        <SubAccountDetails
          agencyDetails={agencyDetails?.id}
          details={subAccount}
          userId={userDetails?.id}
          userName={userDetails?.name}
        />
        <UserDetails
          type="subaccount"
          id={pr.subaccountId}
          subAccounts={subAccounts}
          userData={userDetails}
        />
      </div>
<<<<<<< HEAD
      </div>
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </BlurPage>
  )
}

export default SubaccountSettingPage
