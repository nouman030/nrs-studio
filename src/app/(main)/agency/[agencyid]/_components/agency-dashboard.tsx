import { Building2, Contact2, Goal, Users, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import CreateSubaccountButton from '../all-subaccounts/_components/create-subaccount-btn'
import { ManageMemberButton } from './manage-member-btn'
import { Agency, AgencySidebarOption, SubAccount, Subscription, User } from '@prisma/client'

interface AgencyDashboardProps {
  agencyDetails: {
    id: string
    name: string
    agencyLogo: string | null
    companyEmail: string
    SubAccount: SubAccount[]
    users: User[]
    Subscription: Subscription | null
    goal: number
  }
  user: User & {
    Agency:
      | (Agency & {
          SubAccount: SubAccount[]
          SideBarOption?: AgencySidebarOption[]
          Subscription?: Subscription | null
        })
      | null
  }
}

const formatDate = (date: Date) =>
  date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

export default function AgencyDashboard({
  agencyDetails,
  user,
}: AgencyDashboardProps) {
  const goalPct = Math.min(
    100,
    Math.round((agencyDetails.SubAccount.length / Math.max(1, agencyDetails.goal)) * 100)
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-6 shadow-sheet md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-border bg-secondary/50">
            <Image
              src={agencyDetails.agencyLogo || '/assets/nrs.svg'}
              alt={agencyDetails.name}
              fill
              className="object-contain p-1.5"
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight">
              {agencyDetails.name}
            </h1>
            <p className="truncate text-sm text-muted-foreground">
              {agencyDetails.companyEmail}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" asChild>
            <Link href={`/agency/${agencyDetails.id}/billing`} prefetch={false}>
              Billing
            </Link>
          </Button>
          <CreateSubaccountButton
            user={user}
            id={agencyDetails.id}
            className="w-auto"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 tabular-data">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Subaccounts
            </CardTitle>
            <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {agencyDetails.SubAccount.length}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Active client workspaces
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Team members
            </CardTitle>
            <Users className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {agencyDetails.users.length}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Members across agency
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Subscription
            </CardTitle>
            <Contact2 className="h-4 w-4 text-brass" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {agencyDetails.Subscription?.active
                ? `₹${agencyDetails.Subscription.price}`
                : 'Free'}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {agencyDetails.Subscription?.active
                ? `Renews ${formatDate(agencyDetails.Subscription.currentPeriodEndDate)}`
                : 'Starter plan active'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Agency goal
            </CardTitle>
            <Goal className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-semibold tracking-tight">
                {agencyDetails.SubAccount.length}/{agencyDetails.goal}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {goalPct}%
              </span>
            </div>
            <Progress value={goalPct} className="mt-3 h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <div>
              <CardTitle>Client subaccounts</CardTitle>
              <CardDescription>Open or manage isolated client workspaces</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/agency/${agencyDetails.id}/all-subaccounts`} prefetch={false}>
                View all
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-5">
            {agencyDetails.SubAccount.length > 0 ? (
              <div className="divide-y divide-border rounded-md border border-border">
                {agencyDetails.SubAccount.map((subaccount) => (
                  <div
                    key={subaccount.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-secondary/40"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-border bg-secondary/50">
                        <Image
                          src={subaccount.subAccountLogo || '/assets/nrs.svg'}
                          alt={subaccount.name}
                          fill
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{subaccount.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Created {formatDate(subaccount.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/subaccount/${subaccount.id}`} prefetch={false}>
                        Open workspace
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border py-10 text-center">
                <Building2 className="mb-2 h-8 w-8 text-muted-foreground" aria-hidden="true" />
                <h3 className="text-base font-semibold">No subaccounts yet</h3>
                <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                  Create your first client subaccount to manage funnels and deals.
                </p>
                <div className="mt-4">
                  <CreateSubaccountButton
                    user={user}
                    id={agencyDetails.id}
                    className="w-auto"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-4">
            <div>
              <CardTitle>Team members</CardTitle>
              <CardDescription>Roles and subaccount permissions</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/agency/${agencyDetails.id}/team`} prefetch={false}>
                Team directory
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="divide-y divide-border rounded-md border border-border">
              {agencyDetails.users.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-secondary/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="h-10 w-10 border border-border">
                      <AvatarImage src={member.avatarUrl || undefined} alt={member.name} />
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {member.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold">{member.name}</p>
                        <Badge
                          variant={member.role === 'AGENCY_OWNER' ? 'default' : 'secondary'}
                        >
                          {member.role === 'AGENCY_OWNER'
                            ? 'Owner'
                            : member.role === 'AGENCY_ADMIN'
                              ? 'Admin'
                              : 'Member'}
                        </Badge>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <ManageMemberButton
                    agencyId={agencyDetails.id}
                    subAccounts={agencyDetails.SubAccount}
                    member={member}
                    viewerRole={user.role}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
