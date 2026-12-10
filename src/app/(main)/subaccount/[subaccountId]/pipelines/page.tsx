import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import React from 'react'

type Props = {
    params: Promise<{
        subaccountId: string
    }>
}

const Pipelines = async ({params}: Props) => {

    const pr= await params

     const piplineExists = await db.pipeline.findFirst({
        where:{
            subAccountId: pr.subaccountId
        },
    })

    if (piplineExists) {
        return redirect(`/subaccount/${pr.subaccountId}/pipelines/${piplineExists.id}`)
    }

    let createdPipelineId: string | null = null
    try {
        const pipeline = await db.pipeline.create({
            data: {
                name: 'First Pipeline',
                subAccountId: pr.subaccountId
            }
        })
        createdPipelineId = pipeline.id
    } catch (e) {
        console.error('Failed to create default pipeline:', e)
    }

    if (createdPipelineId) {
        return redirect(`/subaccount/${pr.subaccountId}/pipelines/${createdPipelineId}`)
    }

    return (
        <div className="mx-auto max-w-2xl p-6 text-sm text-muted-foreground">
            Unable to initialize a default pipeline for this subaccount.
        </div>
    )


}

export default Pipelines