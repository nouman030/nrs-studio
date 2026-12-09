import { db } from '@/lib/db'
import EditorProvider from '@/providers/editor/editor-provider'
import { redirect } from 'next/navigation'
import React from 'react'
import FunnelEditorNavigation from './_components/funnel-editor-navigation'
import FunnelEditor from './_components/funnel-editor'
import FunnelEditorSidebar from './_components/funnel-editor-sidebar'

type Props = {
<<<<<<< HEAD
    params: Promise<{
        subaccountId: string
        funnelId: string
        funnelPageId: string
    }>
=======
    params: {
        subaccountId: string
        funnelId: string
        funnelPageId: string
    }
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
            `/subaccount/${pr.subaccountId}/funnels/${pr.funnelId}`
=======
            `/subaccount/${params.subaccountId}/funnels/${params.funnelId}`
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        )
    }


    return (
<<<<<<< HEAD
        <div className="fixed inset-0 z-[20] bg-background overflow-hidden">
=======
        <div className="fixed top-0 bottom-0 left-0 right-0 z-[20] bg-background/95 backdrop-blur-sm overflow-hidden">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                <div className="h-[calc(100dvh-97px)] flex justify-center items-start pt-6 overflow-x-hidden bg-muted/30">
=======
                <div className="h-[calc(100vh-97px)] flex justify-center items-start pt-6 overflow-x-hidden">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    <FunnelEditor funnelPageId={pr.funnelPageId} />
                </div>

                <FunnelEditorSidebar subaccountId={pr.subaccountId} />
            </EditorProvider>
        </div>
    )
}

export default page