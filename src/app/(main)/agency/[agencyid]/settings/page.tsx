import AgencyDetails from '@/components/forms/agency-details'
import UserDetails from '@/components/forms/user-details'
import { db } from '@/lib/db'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

interface PageProps {
  params: Promise<{ agencyid: string }>
}

const SettingsPage = async ({ params }: PageProps) => {
  // Await the params object
  const { agencyid } = await params

  const authUser = await currentUser()
  if (!authUser) return redirect('/sign-in')

  const userDetails = await db.user.findUnique({
    where: {
      email: authUser.emailAddresses[0].emailAddress,
    },
  })

  if (!userDetails) return redirect('/sign-in')

  if (!agencyid || typeof agencyid !== 'string') {
    return redirect('/agency')
  }

  const agencyDetails = await db.agency.findUnique({
    where: {
      id: agencyid,
    },
    include: {
      SubAccount: true,
    },
  })

  if (!agencyDetails) {
    return redirect('/agency')
  }

  return (
<<<<<<< HEAD
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="border-b border-border pb-5">
        <h1 className="heading-2 text-foreground">Agency settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update agency details, white label options, and your member profile.
        </p>
      </div>
      <div className="flex lg:!flex-row flex-col gap-6">
=======
    <div className="flex lg:!flex-row flex-col gap-4">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      <AgencyDetails data={agencyDetails} />
      
      <UserDetails
        type="agency"
        id={agencyid}
        subAccounts={agencyDetails.SubAccount}
        userData={userDetails}
      />
<<<<<<< HEAD
      </div>
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </div>
  )
}

export default SettingsPage

