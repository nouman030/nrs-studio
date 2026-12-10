'use client'

import {
  deleteSubAccount,
  getSubaccountDetails,
  seveActivityLogsNotification,
} from '@/lib/queries'
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'

type Props = {
  subaccountId: string
}

const DeleteButton = ({ subaccountId }: Props) => {
  const router = useRouter()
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
  )
}

export default DeleteButton
