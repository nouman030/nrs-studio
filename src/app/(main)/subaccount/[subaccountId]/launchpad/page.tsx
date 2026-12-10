import BlurPage from '@/components/global/blur-page'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { db } from '@/lib/db'
import { Building2, CheckCircle2, Image as ImageIcon, Kanban, Layers } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

type Props = {
  searchParams: Promise<{
    state?: string
    code?: string
  }>
  params: Promise<{ subaccountId: string }>
}

const LaunchPad = async ({ params }: Props) => {
  const { subaccountId } = await params
  const subaccountDetails = await db.subAccount.findUnique({
    where: {
      id: subaccountId,
    },
    include: {
      Funnels: true,
      Pipeline: true,
      Media: true,
    },
  })

  if (!subaccountDetails) {
    return (
      <BlurPage>
        <div className="mx-auto max-w-4xl p-6 text-sm text-muted-foreground">
          Subaccount workspace was not found.
        </div>
      </BlurPage>
    )
  }

  const allDetailsExist = Boolean(
    subaccountDetails.address &&
      subaccountDetails.subAccountLogo &&
      subaccountDetails.city &&
      subaccountDetails.companyEmail &&
      subaccountDetails.companyPhone &&
      subaccountDetails.country &&
      subaccountDetails.name
  )

  const checklist = [
    {
      index: '01',
      title: 'Complete client business details',
      description: 'Verify business name, address, contact channels, and client brand mark.',
      complete: allDetailsExist,
      href: `/subaccount/${subaccountDetails.id}/settings`,
      actionLabel: 'Edit profile',
      icon: Building2,
    },
    {
      index: '02',
      title: 'Publish your first client funnel',
      description: 'Create a landing page sequence or capture funnel in this workspace.',
      complete: subaccountDetails.Funnels.length > 0,
      href: `/subaccount/${subaccountDetails.id}/funnels`,
      actionLabel: 'Open funnels',
      icon: Layers,
    },
    {
      index: '03',
      title: 'Set up your deal pipeline',
      description: 'Track active client opportunities across structured CRM stages.',
      complete: subaccountDetails.Pipeline.length > 0,
      href: `/subaccount/${subaccountDetails.id}/pipelines`,
      actionLabel: 'Open pipelines',
      icon: Kanban,
    },
    {
      index: '04',
      title: 'Upload client media assets',
      description: 'Store brand images and creative assets for rapid reuse inside pages.',
      complete: subaccountDetails.Media.length > 0,
      href: `/subaccount/${subaccountDetails.id}/media`,
      actionLabel: 'Open media',
      icon: ImageIcon,
    },
  ]

  const completedCount = checklist.filter((item) => item.complete).length

  return (
    <BlurPage>
      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-4">
            {subaccountDetails.subAccountLogo ? (
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-card">
                <Image
                  src={subaccountDetails.subAccountLogo}
                  alt={subaccountDetails.name}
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
            <CardTitle>Client activation steps</CardTitle>
            <CardDescription>
              Configure this client workspace before inviting operators or publishing live funnels.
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
                      className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      href={item.href}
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
    </BlurPage>
  )
}

export default LaunchPad
