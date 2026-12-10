import Unauthorized from '@/components/unauthorized'
import { getAuthUserDetails, verifyAndAcceptInvitation } from '@/lib/queries'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
  searchParams: Promise<{ state?: string; code?: string }>
}

const SubAccountMainPage = async ({ searchParams }: Props) => {
  const pr = await searchParams
  const agencyId = await verifyAndAcceptInvitation()

  if (!agencyId) {
    return <Unauthorized />
  }

  const user = await getAuthUserDetails()
  if (!user) return null

  const getFirstSubaccountWithAccess = user.Permissions.find(
    (permission) => permission.access === true
  )
  const isAgencyAdmin =
    user.role === 'AGENCY_OWNER' || user.role === 'AGENCY_ADMIN'

  if (pr.state) {
    const statePath = pr.state.split('___')[0]
    const stateSubaccountId = pr.state.split('___')[1]
    if (!stateSubaccountId) return <Unauthorized />
    const allowedSubaccount =
      isAgencyAdmin
        ? user.Agency?.SubAccount.some((s) => s.id === stateSubaccountId)
        : user.Permissions.some(
            (p) => p.access && p.subAccountId === stateSubaccountId
          )
    if (!allowedSubaccount) return <Unauthorized />
    return redirect(
      `/subaccount/${stateSubaccountId}/${statePath}?code=${pr.code || ''}`
    )
  }

  if (getFirstSubaccountWithAccess) {
    return redirect(`/subaccount/${getFirstSubaccountWithAccess.subAccountId}`)
  }

  if (isAgencyAdmin && user.Agency?.SubAccount?.length) {
    return redirect(`/subaccount/${user.Agency.SubAccount[0].id}`)
  }

  return <Unauthorized />
}

export default SubAccountMainPage
