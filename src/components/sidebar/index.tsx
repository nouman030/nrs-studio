import React from 'react'
import { getRequestAuthUser } from '@/lib/server-data'
import { AuthUserWithAgencySigebarOptionsSubAccounts } from '@/lib/types'
import MenuOptions from './menu-option'

type Props = {
  id: string
  type: 'agency' | 'subaccount'
  prefetchedUser?: AuthUserWithAgencySigebarOptionsSubAccounts | null
}

const Sidebar = async ({ id, type, prefetchedUser }: Props) => {
  const user =
    prefetchedUser !== undefined ? prefetchedUser : await getRequestAuthUser()
  if (!user) return null
  if (!user.Agency) return null

  const details =
    type === 'agency'
      ? user.Agency
      : user.Agency.SubAccount.find((subaccount) => subaccount.id === id)

  if (!details) return null

  const isWhiteLabeledAgency = user.Agency.whiteLabel
  let sideBarLogo = user.Agency.agencyLogo || '/assets/nrs.svg'

  if (!isWhiteLabeledAgency && type === 'subaccount') {
    sideBarLogo =
      user.Agency.SubAccount.find((subaccount) => subaccount.id === id)
        ?.subAccountLogo ||
      user.Agency.agencyLogo ||
      '/assets/nrs.svg'
  }

  const sidebarOpt =
    type === 'agency'
      ? user.Agency.SidebarOption || []
      : user.Agency.SubAccount.find((subaccount) => subaccount.id === id)
          ?.SidebarOption || []

  const isAdmin =
    user.role === 'AGENCY_OWNER' || user.role === 'AGENCY_ADMIN'
  const subaccounts = isAdmin
    ? user.Agency.SubAccount
    : user.Agency.SubAccount.filter((subaccount) =>
        user.Permissions.some(
          (permission) =>
            permission.subAccountId === subaccount.id && permission.access
        )
      )

  return (
    <MenuOptions
      renderResponsive
      subAccounts={subaccounts}
      sidebarOpt={sidebarOpt}
      sidebarLogo={sideBarLogo}
      details={details}
      user={user}
      id={id}
    />
  )
}

export default Sidebar
