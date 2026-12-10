import AgencyDetails from '@/components/forms/agency-details'
import { ModeToggle } from '@/components/global/mode-toggle'
import { verifyAndAcceptInvitation } from '@/lib/queries'
import { getRequestAuthUser, getRequestClerkUser } from '@/lib/server-data'
import { Plan } from '@prisma/client'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import React from 'react'

const Page = async ({
  searchParams,
}: {
  searchParams: Promise<{ plan?: Plan; state?: string; code?: string }>
}) => {
  const [pr, initialUser, authUser] = await Promise.all([
    searchParams,
    getRequestAuthUser(),
    getRequestClerkUser(),
  ])

  let user = initialUser
  let agencyId = user?.agencyId || null

  // Only run invitation acceptance when the signed-in user is not yet bound to an agency.
  if (!agencyId) {
    agencyId = await verifyAndAcceptInvitation()
    if (agencyId && !user) {
      user = await getRequestAuthUser()
    }
  }

  if (agencyId) {
    if (user?.role === 'SUBACCOUNT_GUEST' || user?.role === 'SUBACCOUNT_USER') {
      return redirect('/subaccount')
    } else if (user?.role === 'AGENCY_OWNER' || user?.role === 'AGENCY_ADMIN') {
      if (pr.plan) {
        return redirect(`/agency/${agencyId}/billing?plan=${pr.plan}`)
      }
      if (pr.state) {
        const [statePath, stateAgencyId] = pr.state.split('___')
        if (!stateAgencyId) return <div className="p-6">Not authorized</div>
        return redirect(
          `/agency/${stateAgencyId}/${statePath}?code=${pr.code || ''}`
        )
      }
      return redirect(`/agency/${agencyId}`)
    }
    return <div className="p-6">Not authorized</div>
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background">
              <Image src="/assets/nrs.svg" width={20} height={20} alt="" />
            </span>
            <span className="font-semibold tracking-tight">NRS Studio</span>
          </Link>
          <ModeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold tracking-tight">Create your agency</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Set up your workspace identity and primary business details to unlock client subaccounts.
          </p>
        </div>

        <AgencyDetails
          data={{ companyEmail: authUser?.emailAddresses[0]?.emailAddress }}
        />
      </main>
    </div>
  )
}

export default Page
