'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import { v4 } from 'uuid'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import FileUpload from '../global/file-upload'
import { useToast } from '@/hooks/use-toast'
import { seveActivityLogsNotification, upsertSubAccount } from '@/lib/queries'
import Loading from '../global/loading'
import { useModal } from '@/providers/modal-provider'
import type { SubAccount } from '@prisma/client'
import { Lock } from 'lucide-react'
import Link from 'next/link'

const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  companyEmail: z.string().email({ message: 'Invalid email address.' }),
  companyPhone: z
    .string()
    .min(10, { message: 'Phone number must be at least 10 digits.' }),
  address: z
    .string()
    .min(5, { message: 'Address must be at least 5 characters.' }),
  city: z.string().min(2, { message: 'City must be at least 2 characters.' }),
  subAccountLogo: z.string().url({ message: 'Please upload a valid logo.' }),
  zipCode: z
    .string()
    .min(5, { message: 'Postal code must be at least 5 characters.' }),
  state: z.string().min(2, { message: 'State must be at least 2 characters.' }),
  country: z
    .string()
    .min(2, { message: 'Country must be at least 2 characters.' }),
})

interface SubAccountDetailsProps {
  agencyDetails?: string
  details?: Partial<SubAccount>
  userId: string
  userName: string
  subscriptionPrice?: number
  currentSubAccountsCount?: number
}

function SubAccountDetails({
  details = {},
  agencyDetails,
  userName,
  subscriptionPrice = 0,
  currentSubAccountsCount = 0,
}: SubAccountDetailsProps) {
  const { toast } = useToast()
  const { setClose } = useModal()
  const router = useRouter()

  const form = useForm<z.infer<typeof formSchema>>({
    mode: 'onBlur',
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: details?.name || '',
      companyEmail: details?.companyEmail || '',
      companyPhone: details?.companyPhone || '',
      address: details?.address || '',
      city: details?.city || '',
      zipCode: details?.zipCode || '',
      state: details?.state || '',
      country: details?.country || '',
      subAccountLogo: details?.subAccountLogo || '',
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await upsertSubAccount({
        id: details?.id ? details.id : v4(),
        address: values.address,
        subAccountLogo: values.subAccountLogo,
        city: values.city,
        companyPhone: values.companyPhone,
        country: values.country,
        name: values.name,
        state: values.state,
        zipCode: values.zipCode,
        createdAt: details?.createdAt || new Date(),
        updatedAt: new Date(),
        companyEmail: values.companyEmail,
        agencyId: agencyDetails || '',
        connectAccountId: details?.connectAccountId || '',
        goal: details?.goal || 5000,
      })

      if (!response) {
        throw new Error('Could not save subaccount details.')
      }

      const targetAgencyId = response.agencyId || agencyDetails
      const targetSubaccountId = response.id || details?.id
      if (targetAgencyId && targetSubaccountId) {
        await seveActivityLogsNotification({
          agencyId: targetAgencyId,
          description: `${userName} | ${details?.id ? 'updated' : 'created'} subaccount | ${response.name}`,
          subaccountId: targetSubaccountId,
        })
      }

      toast({
        title: details?.id ? 'Subaccount updated' : 'Subaccount created',
        description: `${response.name} was saved successfully.`,
      })

      setClose()
      router.refresh()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description:
          error instanceof Error
            ? error.message
            : `Could not ${details?.id ? 'update' : 'create'} subaccount.`,
      })
    }
  }

  const isLoading = form.formState.isSubmitting

  const getSubAccountLimit = () => {
    if (subscriptionPrice >= 100) return Infinity
    if (subscriptionPrice > 0) return 10
    return 3
  }

  const subAccountLimit = getSubAccountLimit()
  const isUpgradeRequired =
    !details?.id && currentSubAccountsCount >= subAccountLimit

  if (isUpgradeRequired) {
    return (
      <Card className="w-full border-brass/40 bg-card">
        <CardHeader>
          <div className="flex items-center gap-2 text-brass">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <CardTitle>Subaccount limit reached</CardTitle>
          </div>
          <CardDescription>
            {subscriptionPrice > 0
              ? 'Your Basic plan includes up to 10 subaccounts. Upgrade to Unlimited for uncapped client accounts.'
              : 'Your Starter plan includes up to 3 subaccounts. Upgrade to Basic or Unlimited to add more clients.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-border bg-secondary/50 p-4 text-sm tabular-data">
            <p className="font-medium text-foreground">
              Active subaccounts: {currentSubAccountsCount} /{' '}
              {subAccountLimit === Infinity ? 'Unlimited' : subAccountLimit}
            </p>
            <p className="mt-1 text-muted-foreground">
              Current plan: {subscriptionPrice === 0 ? 'Starter (Free)' : `₹${subscriptionPrice}/month`}
            </p>
          </div>
          <Button asChild className="w-full">
            <Link href={`/agency/${agencyDetails}/billing`} onClick={() => setClose()}>
              Upgrade plan in billing
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Subaccount details</CardTitle>
        <CardDescription>
          Configure client contact details and brand mark for this workspace.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="subAccountLogo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client logo</FormLabel>
                  <FormControl>
                    <FileUpload
                      apiEndpoint="subaccountLogo"
                      value={field.value}
                      onchange={(url) => field.onChange(url)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account name</FormLabel>
                    <FormControl>
                      <Input required placeholder="Client business name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="companyEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Account email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="client@company.example"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="companyPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone number</FormLabel>
                  <FormControl>
                    <Input placeholder="+91 98765 43210" required {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Street address</FormLabel>
                  <FormControl>
                    <Input required placeholder="Street and building" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input required placeholder="City" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>State</FormLabel>
                    <FormControl>
                      <Input required placeholder="State" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="zipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Postal code</FormLabel>
                    <FormControl>
                      <Input required placeholder="Postal code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="country"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Country</FormLabel>
                  <FormControl>
                    <Input required placeholder="Country" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : (
                'Save subaccount details'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default SubAccountDetails
