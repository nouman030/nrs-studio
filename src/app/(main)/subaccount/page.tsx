import Unauthorized from '@/components/unauthorized'
import { getAuthUserDetails, verifyAndAcceptInvitation } from '@/lib/queries'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
<<<<<<< HEAD
  searchParams: Promise<{ state?: string; code?: string }>
}

const SubAccountMainPage = async ({ searchParams }: Props) => {
  const pr = await searchParams
=======
  searchParams: { state: string; code: string }
}

const SubAccountMainPage = async ({ searchParams }: Props) => {
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  const agencyId = await verifyAndAcceptInvitation()

  if (!agencyId) {
    return <Unauthorized />
  }

  const user = await getAuthUserDetails()
<<<<<<< HEAD
  if (!user) return null
=======
  if (!user) return
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const getFirstSubaccountWithAccess = user.Permissions.find(
    (permission) => permission.access === true
  )

<<<<<<< HEAD
  if (pr.state) {
    const statePath = pr.state.split('___')[0]
    const stateSubaccountId = pr.state.split('___')[1]
    if (!stateSubaccountId) return <Unauthorized />
    return redirect(
      `/subaccount/${stateSubaccountId}/${statePath}?code=${pr.code || ''}`
=======
  if (searchParams.state) {
    const statePath = searchParams.state.split('___')[0]
    const stateSubaccountId = searchParams.state.split('___')[1]
    if (!stateSubaccountId) return <Unauthorized />
    return redirect(
      `/subaccount/${stateSubaccountId}/${statePath}?code=${searchParams.code}`
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    )
  }

  if (getFirstSubaccountWithAccess) {
    return redirect(`/subaccount/${getFirstSubaccountWithAccess.subAccountId}`)
  }

  return <Unauthorized />
}

export default SubAccountMainPage
