import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { db } from '@/lib/db'
import { Building2, CheckCircle2, CreditCard, Layers, Users } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

type Props = {
  params: Promise<{
    agencyid: string
  }>
  searchParams: Promise<{
    code?: string
  }>
}

const LaunchpadPage = async ({ params }: Props) => {
  const { agencyid } = await params
  const agencyDetails = await db.agency.findUnique({
    where: {
      id: agencyid,
    },
    include: {
      SubAccount: true,
      users: true,
      Subscription: true,
    },
  })

  if (!agencyDetails) {
    return (
      <div className="mx-auto max-w-4xl p-6 text-sm text-muted-foreground">
        Agency workspace was not found.
      </div>
    )
  }

  const allDetailsExist = Boolean(
    agencyDetails.address &&
      agencyDetails.agencyLogo &&
      agencyDetails.city &&
      agencyDetails.companyEmail &&
      agencyDetails.companyPhone &&
      agencyDetails.country &&
      agencyDetails.name &&
      agencyDetails.state &&
      agencyDetails.zipCode
  )

  const hasSubaccount = agencyDetails.SubAccount.length > 0
  const hasInvitedTeam = agencyDetails.users.length > 1
  const hasActivePlan = Boolean(agencyDetails.Subscription?.active)

  const checklist = [
    {
      index: '01',
      title: 'Complete your agency profile',
      description: 'Confirm legal business name, registered address, contact email, and workspace mark.',
      complete: allDetailsExist,
      href: `/agency/${agencyid}/settings`,
      actionLabel: 'Open settings',
      icon: Building2,
    },
    {
      index: '02',
      title: 'Create your first client subaccount',
      description: 'Provision an isolated workspace for client funnels, CRM contacts, and deal pipelines.',
      complete: hasSubaccount,
      href: `/agency/${agencyid}/all-subaccounts`,
      actionLabel: 'Manage subaccounts',
      icon: Layers,
    },
    {
      index: '03',
      title: 'Invite operators to your roster',
      description: 'Assign agency admin or subaccount member roles with scoped workspace permissions.',
      complete: hasInvitedTeam,
      href: `/agency/${agencyid}/team`,
      actionLabel: 'Invite team',
      icon: Users,
    },
    {
      index: '04',
      title: 'Configure agency billing capacity',
      description: 'Review INR monthly subscription tiers or continue on Starter Free while onboarding.',
      complete: hasActivePlan,
      href: `/agency/${agencyid}/billing`,
      actionLabel: 'View billing',
      icon: CreditCard,
    },
  ]

  const completedCount = checklist.filter((item) => item.complete).length

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          {agencyDetails.agencyLogo ? (
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-card">
              <Image
                src={agencyDetails.agencyLogo}
                alt={agencyDetails.name}
                fill
                className="object-contain p-1.5"
              />
            </div>
          ) : null}
          <div>
            <h1 className="heading-2 text-foreground">Workspace setup checklist</h1>
          </div>
        </div>
        <Badge
          variant={completedCount === checklist.length ? 'success' : 'secondary'}
          className="gap-1.5"
        >
          <span className="font-mono tabular-data">
            {completedCount}/{checklist.length}
          </span>
          <span>completed</span>
        </Badge>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle>Getting started</CardTitle>
          <CardDescription>
            Follow the operational sequence below to configure your agency book and client workspaces.
          </CardDescription>
        </CardHeader>

        <CardContent className="divide-y divide-border p-0">
          {checklist.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.index}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground tabular-data">
                        {item.index}
                      </span>
                      <h2 className="text-sm font-semibold text-foreground">{item.title}</h2>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>

                {item.complete ? (
                  <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-primary">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Configured</span>
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.actionLabel}
                  </Link>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}

export default LaunchpadPage
