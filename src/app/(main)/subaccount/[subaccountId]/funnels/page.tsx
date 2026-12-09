import { getFunnels } from '@/lib/queries'
import React from 'react'
import { Plus } from 'lucide-react'
import { columns } from './columns'
import { db } from '@/lib/db'
import BlurPage from '@/components/global/blur-page'
import FunnelsDataTable from './data-table'
import FunnelForm from '@/components/forms/funnel-form'

<<<<<<< HEAD
const Funnels = async ({ params }: { params: Promise<{ subaccountId: string }> }) => {
=======
const Funnels = async ({ params }: { params: { subaccountId: string } }) => {
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  const pr = await params
  const funnels = await getFunnels(pr.subaccountId)
  if (!funnels) return null

  // Get subaccount details to fetch agency ID
  const subaccountDetails = await db.subAccount.findUnique({
    where: {
      id: pr.subaccountId,
    },
    include: {
      Agency: {
        include: {
          Subscription: true
        }
      }
    }
  })

  if (!subaccountDetails) return null

  const subscriptionPrice = Number(subaccountDetails.Agency?.Subscription?.price || 0)
  const currentFunnelsCount = funnels.length

  return (
    <BlurPage>
<<<<<<< HEAD
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="border-b border-border pb-6">
          <h1 className="heading-2 text-foreground">Funnels and landing pages</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create conversion funnels, configure custom subdomains, and edit individual pages.
          </p>
        </div>
        <FunnelsDataTable
=======
      <FunnelsDataTable
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        actionButtonText={
          <>
            <Plus size={15} />
            Create Funnel
          </>
        }
        modalChildren={
          <FunnelForm 
            subAccountId={pr.subaccountId}
            subscriptionPrice={subscriptionPrice}
            currentFunnelsCount={currentFunnelsCount}
            agencyId={subaccountDetails.Agency?.id || ''}
          />
        }
        filterValue="name"
        columns={columns}
        data={funnels}
      />
<<<<<<< HEAD
      </div>
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </BlurPage>
  )
}

export default Funnels
