import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { db } from '@/lib/db'
import { getLanesWithTicketAndTags, getPipeLineDetails, updateLanesOrder, updateTicketsOrder } from '@/lib/queries'
import { LaneDetail } from '@/lib/types'
import { redirect } from 'next/navigation'
import React from 'react'
import PipelineInfobar from '../_components/pipeline-infobar'
import PipelineSettings from '../_components/pipeline-settings'
import PipelineView from '../_components/pipeline-view'

type Props = {
    params: Promise<{
        subaccountId: string
        pipelineId: string
    }>
}

const PipelinePage = async ({params}: Props) => {

    const pr = await params

    const pipelineDetails = await getPipeLineDetails(pr.pipelineId)
    if (!pipelineDetails || pipelineDetails.subAccountId !== pr.subaccountId) {
        return redirect(`/subaccount/${pr.subaccountId}/pipelines`)
    }

   const pipelines = await db.pipeline.findMany({
    where: { subAccountId : pr.subaccountId }
   })

   const lanes = (await getLanesWithTicketAndTags(pr.pipelineId)) as LaneDetail[]

  return (
    <Tabs defaultValue="view" className="w-full">
      <div className="border-b border-border bg-card px-4 sm:px-6 lg:px-8">
        <TabsList className="flex h-auto min-h-16 w-full flex-wrap items-center justify-between gap-3 rounded-none border-0 bg-transparent p-0 py-3">
          <PipelineInfobar
            pipelineId={pr.pipelineId}
            subAccountId={pr.subaccountId}
            pipelines={pipelines}
          />
          <div className="flex items-center gap-1 rounded-md border border-border bg-background p-1">
            <TabsTrigger value="view">Pipeline View</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </div>
        </TabsList>
      </div>
      <TabsContent value="view" className="mt-0">
            <PipelineView
             lanes={lanes}
             pipelineDetails={pipelineDetails}
             pipelineId={pr.pipelineId}
             subaccountId={pr.subaccountId}
             updateLanesOrder={updateLanesOrder}
             updateTicketsOrder={updateTicketsOrder}
            />
        </TabsContent>
        <TabsContent value='settings'>
            <PipelineSettings
             pipelineId={pr.pipelineId}
             pipelines={pipelines}
             subaccountId={pr.subaccountId}
            />
        </TabsContent>
    </Tabs>
  )
}

export default PipelinePage