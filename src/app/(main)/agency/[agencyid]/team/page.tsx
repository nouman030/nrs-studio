import { db } from '@/lib/db'
import React from 'react'
import DataTable from './data-table'
import { Plus } from 'lucide-react'
import { currentUser } from '@clerk/nextjs/server'
import { columns } from './columns'
import SendInvitation from '@/components/forms/send-invitation'
<<<<<<< HEAD
import InvitationsList from '@/components/invitations/invitations-list'
import { redirect } from 'next/navigation'
import Link from 'next/link'

type Props = {
    params: Promise<{ agencyid: string }>
=======

type Props = {
    params: { agencyid: string }
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}

const TeamPage = async ({ params }: Props) => {
    const authUser = await currentUser()
<<<<<<< HEAD
    if (!authUser) return redirect('/agency/sign-in')
=======
    if (!authUser) return null
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

    const { agencyid } = await params

    const agencyDetails = await db.agency.findUnique({
        where: {
            id: agencyid,
        },
        include: {
            SubAccount: true,
            Subscription: true,
        },
    })

    if (!agencyDetails) {
<<<<<<< HEAD
        return (
            <div className="mx-auto max-w-4xl p-6 text-sm text-muted-foreground">
                Agency record was not found.
            </div>
        )
=======
        return <div>Agency not found</div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    }

    const teamMembers = await db.user.findMany({
        where: {
            Agency: {
                id: agencyid,
            },
        },
        include: {
            Agency: {
                include: {
                    SubAccount: true
                }
            },
            Permissions: {
                include: {
                    SubAccount: true
                }
            },
        }
    })

<<<<<<< HEAD
    const subPrice = Number(agencyDetails.Subscription?.price || 0)
    const seatLimit = subPrice >= 199 ? 'Unlimited' : subPrice >= 49 ? '10 seats' : '2 seats'

    return (
        <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="heading-2 text-foreground">Team members and invitations</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage agency roles, client subaccount permissions, and pending seat invitations.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="rounded-md border border-border bg-card px-3 py-2">
                        <span className="text-muted-foreground">Active members </span>
                        <span className="font-mono font-semibold tabular-data text-foreground">
                            {teamMembers.length}
                        </span>
                    </div>
                    <div className="rounded-md border border-border bg-card px-3 py-2">
                        <span className="text-muted-foreground">Plan capacity </span>
                        <span className="font-mono font-semibold tabular-data text-foreground">
                            {seatLimit}
                        </span>
                    </div>
                    <Link
                        href={`/agency/${agencyid}/billing`}
                        className="rounded-md border border-border bg-background px-3 py-2 font-medium text-foreground transition-colors hover:bg-muted"
                    >
                        Manage plan
                    </Link>
                </div>
            </div>

            <DataTable
                actionButtonText={
                    <>
                        <Plus size={16} />
                        Invite Member
                    </>
                }
                modalChildren={
                    <SendInvitation
                        agencyId={agencyDetails.id}
                        teamMembersCount={teamMembers.length}
                        subscriptionPrice={subPrice}
                    />
                }
                filterValue="name"
                columns={columns}
                data={teamMembers}
            />

            <InvitationsList agencyId={agencyDetails.id} />
        </div>
=======
    return (
        <DataTable 
            actionButtonText={<><Plus size={15}/></>}
            modalChildren={
                <SendInvitation 
                    agencyId={agencyDetails.id}
                    teamMembersCount={teamMembers.length}
                    subscriptionPrice={Number(agencyDetails.Subscription?.price || 0)}
                />
            }
            filterValue='name'
            columns={columns}
            data={teamMembers}
        />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    )
}

export default TeamPage

