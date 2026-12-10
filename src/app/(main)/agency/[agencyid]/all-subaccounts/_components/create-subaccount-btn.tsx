'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { useModal } from '@/providers/modal-provider'
import { Plus } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import CustomModal from '@/components/global/custom-modal'
import SubAccountDetails from '@/components/forms/subaccount-details'
import { Agency, SubAccount, AgencySidebarOption, User, Subscription } from '@prisma/client'

type Props = {
  user: User & {
    Agency:
      | (Agency & {
          SubAccount: SubAccount[]
          SideBarOption?: AgencySidebarOption[]
          Subscription?: Subscription | null
        })
      | null
  }
  id: string
  className?: string
}

const CreateSubaccountButton = ({ className, user }: Props) => {
  const { setOpen } = useModal()
  const agencyDetails = user?.Agency

  if (!agencyDetails) return null

  const subscriptionPrice = agencyDetails.Subscription?.active
    ? Number(agencyDetails.Subscription?.price || 0)
    : 0
  const currentSubAccountsCount = agencyDetails.SubAccount.length

  return (
    <Button
      type="button"
      className={twMerge('flex items-center gap-2', className)}
      onClick={() => {
        setOpen(
          <CustomModal
            title="Create subaccount"
            subheading="Each subaccount keeps its own logo, funnels, pipelines, and contacts."
          >
            <SubAccountDetails
              agencyDetails={agencyDetails.id}
              userId={user.id}
              userName={user.name}
              subscriptionPrice={subscriptionPrice}
              currentSubAccountsCount={currentSubAccountsCount}
            />
          </CustomModal>
        )
      }}
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
      Create subaccount
    </Button>
  )
}

export default CreateSubaccountButton
