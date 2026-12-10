'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { useModal } from '@/providers/modal-provider'
import CustomModal from '@/components/global/custom-modal'
import UserDetails from '@/components/forms/user-details'
import { Role, SubAccount, User } from '@prisma/client'

type Props = {
  agencyId: string
  subAccounts: SubAccount[]
  member: User
  viewerRole?: Role
  variant?: 'ghost' | 'outline'
}

export function ManageMemberButton({
  agencyId,
  subAccounts,
  member,
  viewerRole,
  variant = 'outline',
}: Props) {
  const { setOpen } = useModal()

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      onClick={() => {
        setOpen(
          <CustomModal
            title="Edit team member"
            subheading="Update role details and toggle access to individual client subaccounts."
          >
            <UserDetails
              type="agency"
              id={agencyId}
              subAccounts={subAccounts}
              userData={member}
              viewerRole={viewerRole}
            />
          </CustomModal>
        )
      }}
    >
      Manage
    </Button>
  )
}
