import BlurPage from '@/components/global/blur-page'
<<<<<<< HEAD
import { Badge } from '@/components/ui/badge'
=======
import { Button } from '@/components/ui/button'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { db } from '@/lib/db'
<<<<<<< HEAD
import { Building2, CheckCircle2, Image as ImageIcon, Kanban, Layers } from 'lucide-react'
=======
import { CheckCircleIcon } from 'lucide-react'
//import { stripe } from '@/lib/stripe'
// import { getStripeOAuthLink } from '@/lib/utils'
// import { CheckCircleIcon } from 'lucide-react'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

type Props = {
<<<<<<< HEAD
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
=======
  searchParams: {
    state: string
    code: string
  }
  params: { subaccountId: string }
}

const LaunchPad = async ({ params, searchParams }: Props) => {

  const pr = await params;
  const subaccountDetails = await db.subAccount.findUnique({
    where: {
      id: pr.subaccountId,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    },
  })

  if (!subaccountDetails) {
<<<<<<< HEAD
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
          <Badge variant={completedCount === checklist.length ? 'success' : 'secondary'}>
            <span className="font-mono tabular-data">
              {completedCount}/{checklist.length}
            </span>{' '}
            completed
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
=======
    return
  }

  const allDetailsExist =
    subaccountDetails.address &&
    subaccountDetails.subAccountLogo &&
    subaccountDetails.city &&
    subaccountDetails.companyEmail &&
    subaccountDetails.companyPhone &&
    subaccountDetails.country &&
    subaccountDetails.name 
  

  return (
    <BlurPage>
      <div className="flex flex-col justify-center items-center">
        <div className="w-full h-full max-w-[800px]">
          <Card className="border-none ">
            <CardHeader>
              <CardTitle>Lets get started!</CardTitle>
              <CardDescription>
                Follow the steps below to get your account setup correctly.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex justify-between items-center w-full h-20 border p-4 rounded-lg ">
                <div className="flex items-center gap-4">
                  <Image
                    src="/appstore.png"
                    alt="App logo"
                    height={80}
                    width={80}
                    className="rounded-md object-contain"
                  />
                  <p>Save the website as a shortcut on your mobile devide</p>
                </div>
                <Button>Start</Button>
              </div>
              <div className="flex justify-between items-center w-full h-20 border p-4 rounded-lg">
                <div className="flex items-center gap-4">
                  <Image
                    src="/stripelogo.png"
                    alt="App logo"
                    height={80}
                    width={80}
                    className="rounded-md object-contain "
                  />
                  <p>
                    Connect your stripe account to accept payments. Stripe is
                    used to run payouts.
                  </p>
                </div>
              
              </div>
              <div className="flex justify-between items-center w-full h-20 border p-4 rounded-lg">
                <div className="flex items-center gap-4">
                  <Image
                    src={subaccountDetails.subAccountLogo}
                    alt="App logo"
                    height={80}
                    width={80}
                    className="rounded-md object-contain p-4"
                  />
                  <p>Fill in all your business details.</p>
                </div>
                {allDetailsExist ? (
                  <CheckCircleIcon
                    size={50}
                    className=" text-primary p-2 flex-shrink-0"
                  />
                ) : (
                  <Link
                    className="bg-primary py-2 px-4 rounded-md text-white"
                    href={`/subaccount/${subaccountDetails.id}/settings`}
                  >
                    Start
                  </Link>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      </div>
    </BlurPage>
  )
}

export default LaunchPad
