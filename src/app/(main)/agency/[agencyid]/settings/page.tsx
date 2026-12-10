import AgencyDetails from '@/components/forms/agency-details'
import UserDetails from '@/components/forms/user-details'
import { getRequestAuthUser, getRequestClerkUser } from '@/lib/server-data'
import { redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ agencyid: string }>
}

const SettingsPage = async ({ params }: PageProps) => {
  const [{ agencyid }, clerkUser, userDetails] = await Promise.all([
    params,
    getRequestClerkUser(),
    getRequestAuthUser(),
  ])

  if (!clerkUser) return redirect('/agency/sign-in')
  if (!userDetails) return redirect('/agency/sign-in')

  if (!agencyid || typeof agencyid !== 'string' || userDetails.agencyId !== agencyid) {
    return redirect('/agency')
  }

  const agencyDetails = userDetails.Agency
  if (!agencyDetails) {
    return redirect('/agency')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="border-b border-border pb-5">
        <h1 className="heading-2 text-foreground">Agency settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update agency details, white label options, and your member profile.
        </p>
      </div>
      <div className="flex flex-col gap-6 lg:!flex-row">
        <AgencyDetails data={agencyDetails} />

        <UserDetails
          type="agency"
          id={agencyid}
          subAccounts={agencyDetails.SubAccount}
          userData={userDetails}
          viewerRole={userDetails.role}
        />
      </div>
    </div>
  )
}

export default SettingsPage
