'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import {
  deleteSubAccount,
  getSubaccountDetails,
  seveActivityLogsNotification,
} from '@/lib/queries'
import { useRouter } from 'next/navigation'
<<<<<<< HEAD
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
=======
import React from 'react'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

type Props = {
  subaccountId: string
}

const DeleteButton = ({ subaccountId }: Props) => {
  const router = useRouter()
<<<<<<< HEAD
  const [deleting, setDeleting] = useState(false)

  return (
    <Button
      type="button"
      variant="destructive"
      disabled={deleting}
      onClick={async () => {
        setDeleting(true)
        try {
          const response = await getSubaccountDetails(subaccountId)
          await seveActivityLogsNotification({
            agencyId: undefined,
            description: `Deleted a subaccount | ${response?.name}`,
            subaccountId,
          })
          await deleteSubAccount(subaccountId)
          router.refresh()
        } finally {
          setDeleting(false)
        }
      }}
    >
      {deleting ? 'Deleting...' : 'Delete subaccount'}
    </Button>
=======

  return (
    <div
      className="text-white"
      onClick={async () => {
        const response = await getSubaccountDetails(subaccountId)
        await seveActivityLogsNotification({
          agencyId: undefined,
          description: `Deleted a subaccount | ${response?.name}`,
          subaccountId,
        })
        await deleteSubAccount(subaccountId)
        router.refresh()
      }}
    >
      Delete Sub Account
    </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  )
}

export default DeleteButton
