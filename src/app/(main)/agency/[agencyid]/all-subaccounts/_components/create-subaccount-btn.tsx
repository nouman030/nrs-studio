<<<<<<< HEAD
'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { useModal } from '@/providers/modal-provider'
import { Plus } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import CustomModal from '@/components/global/custom-modal'
import SubAccountDetails from '@/components/forms/subaccount-details'
import { Agency, SubAccount, AgencySidebarOption, User, Subscription } from '@prisma/client'
=======
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { useModal } from '@/providers/modal-provider';
import { PlusCircleIcon } from 'lucide-react';
import { twMerge } from 'tailwind-merge';
import CustomModal from '@/components/global/custom-modal';
import SubAccountDetails from '@/components/forms/subaccount-details';
import { Agency, SubAccount, AgencySidebarOption, User, Subscription } from '@prisma/client';
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

type Props = {
  user: User & {
    Agency:
      | (Agency & {
<<<<<<< HEAD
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

  const subscriptionPrice = Number(agencyDetails.Subscription?.price || 0)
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
=======
          SubAccount: SubAccount[];
          SideBarOption?: AgencySidebarOption[];
          Subscription?: Subscription | null;
        })
      | null;
  };
  id: string;
  className?: string;
};

const CreateSubaccountButton = ({ className, id, user }: Props) => {
  const { setOpen } = useModal();
  const agencyDetails = user?.Agency;

  if (!agencyDetails) return null;

  const subscriptionPrice = Number(agencyDetails.Subscription?.price || 0);
  const currentSubAccountsCount = agencyDetails.SubAccount.length;

  return (
    <Button
      className={twMerge('w-full flex gap-4', className)}
      onClick={() => {
        setOpen(
          <CustomModal
            title="Create a Subaccount"
            subheading="You can manage multiple subaccounts."
          >
            <SubAccountDetails
              agencyDetails={agencyDetails?.id}
              userId={user?.id}
              userName={user?.name}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              subscriptionPrice={subscriptionPrice}
              currentSubAccountsCount={currentSubAccountsCount}
            />
          </CustomModal>
<<<<<<< HEAD
        )
      }}
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
      Create subaccount
    </Button>
  )
}

export default CreateSubaccountButton
=======
        );
      }}
    >
      <PlusCircleIcon size={15} />
      Create Sub Account
    </Button>
  );
};

export default CreateSubaccountButton;
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
