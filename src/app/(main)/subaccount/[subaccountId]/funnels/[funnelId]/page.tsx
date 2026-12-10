import BlurPage from '@/components/global/blur-page'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getFunnel } from '@/lib/queries'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'
import FunnelSteps from './_components/funnel-steps'
import FunnelSettings from './_components/funnel-settings'

type Props = {
  params: Promise<{ funnelId: string; subaccountId: string }>
}

const FunnelPage = async ({ params }: Props) => {
  const pr = await params
  const funnelPages = await getFunnel(pr.funnelId)
  if (!funnelPages)
    return redirect(`/subaccount/${pr.subaccountId}/funnels`)

  return (
    <BlurPage>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
        <Link
          href={`/subaccount/${pr.subaccountId}/funnels`}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to funnels
        </Link>
      <h1 className="text-3xl mb-8">{funnelPages.name}</h1>
      <Tabs
        defaultValue="steps"
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 bg-transparent sm:w-[320px]">
          <TabsTrigger value="steps">Steps</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsContent value="steps">
          <FunnelSteps
            funnel={funnelPages}
            subaccountId={pr.subaccountId}
            pages={funnelPages.FunnelPages}
            funnelId={pr.funnelId}
          />
        </TabsContent>
        <TabsContent value="settings">
          <FunnelSettings
            subaccountId={pr.subaccountId}
            defaultData={funnelPages}
          />
        </TabsContent>
      </Tabs>
      </div>
    </BlurPage>
  )
}

export default FunnelPage
