import {
  getRequestAgencyOverview,
  getRequestAuthUser,
} from '@/lib/server-data'
import AgencyDashboard from './_components/agency-dashboard'
import ProAgencyDashboard from './_components/AdvanceAgancy-Dashbord'

type AgencyProps = {
  params: Promise<{ agencyid: string }>
}

export default async function AgencyPage({ params }: AgencyProps) {
  const pr = await params
  const [user, agencyDetails] = await Promise.all([
    getRequestAuthUser(),
    getRequestAgencyOverview(pr.agencyid),
  ])

  if (!user) return null

  if (!agencyDetails) {
    return <div className="p-6">Agency not found</div>
  }

  const isActivePaidPlan =
    Boolean(agencyDetails.Subscription?.active) &&
    Number(agencyDetails.Subscription?.price || 0) > 0

  return isActivePaidPlan ? (
    <ProAgencyDashboard agencyDetails={agencyDetails} user={user} />
  ) : (
    <AgencyDashboard agencyDetails={agencyDetails} user={user} />
  )
}
