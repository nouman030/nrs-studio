import { db } from '@/lib/db'
import EditorProvider from '@/providers/editor/editor-provider'
import { redirect } from 'next/navigation'
import React from 'react'
import FunnelEditorNavigation from './_components/funnel-editor-navigation'
import FunnelEditor from './_components/funnel-editor'
import FunnelEditorSidebar from './_components/funnel-editor-sidebar'

type Props = {
    params: Promise<{
        subaccountId: string
        funnelId: string
        funnelPageId: string
    }>
}

const page = async ({ params }: Props) => {
    const pr = await params

    const funnelPageDetails = await db.funnelPage.findFirst({
        where: {
            id: pr.funnelPageId,
        },

    })

    if (!funnelPageDetails) {
        return redirect(
            `/subaccount/${pr.subaccountId}/funnels/${pr.funnelId}`
        )
    }


    return (
        <div className="fixed inset-0 z-[20] bg-background overflow-hidden">
            <EditorProvider
                subaccountId={pr.subaccountId}
                funnelId={pr.funnelId}
                pageDetails={funnelPageDetails}
            >
                <FunnelEditorNavigation
                    funnelId={pr.funnelId}
                    funnelPageDetails={funnelPageDetails}
                    subaccountId={pr.subaccountId}
                />
                <div className="h-[calc(100dvh-97px)] flex justify-center items-start pt-6 overflow-x-hidden bg-muted/30">
                    <FunnelEditor funnelPageId={pr.funnelPageId} />
                </div>

                <FunnelEditorSidebar subaccountId={pr.subaccountId} />
            </EditorProvider>
        </div>
    )
}

export default page