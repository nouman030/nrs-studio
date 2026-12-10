'use client'

import React, { useEffect, useState } from 'react'
import { z } from 'zod'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { useForm } from 'react-hook-form'
import { Funnel } from '@prisma/client'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { CreateFunnelFormSchema } from '@/lib/types'
import { seveActivityLogsNotification, upsertFunnel } from '@/lib/queries'
import { v4 } from 'uuid'
import { toast } from '@/hooks/use-toast'
import { useModal } from '@/providers/modal-provider'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import FileUpload from '../global/file-upload'
import { Lock } from 'lucide-react'
import Link from 'next/link'

interface CreateFunnelProps {
  defaultData?: Funnel
  subAccountId: string
  subscriptionPrice: number
  currentFunnelsCount: number
  agencyId: string
  mode?: 'create' | 'update'
}

const FunnelForm: React.FC<CreateFunnelProps> = ({
  defaultData,
  subAccountId,
  subscriptionPrice,
  currentFunnelsCount,
  agencyId,
  mode = 'create',
}) => {
  const { setClose } = useModal()
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const form = useForm<z.infer<typeof CreateFunnelFormSchema>>({
    mode: 'onBlur',
    resolver: zodResolver(CreateFunnelFormSchema),
    defaultValues: {
      name: defaultData?.name || '',
      description: defaultData?.description || '',
      favicon: defaultData?.favicon || '',
      subDomainName: defaultData?.subDomainName || '',
    },
  })

  useEffect(() => {
    if (defaultData) {
      form.reset({
        description: defaultData.description || '',
        favicon: defaultData.favicon || '',
        name: defaultData.name || '',
        subDomainName: defaultData.subDomainName || '',
      })
    }
  }, [defaultData, form])

  const isSubmitting = form.formState.isSubmitting

  const getFunnelLimit = () => {
    if (subscriptionPrice >= 100) return Infinity
    if (subscriptionPrice > 0) return 5
    return 1
  }

  const funnelLimit = getFunnelLimit()
  const isUpgradeRequired = currentFunnelsCount >= funnelLimit

  if (isUpgradeRequired && mode === 'create') {
    return (
      <Card className="w-full border-brass/40 bg-card">
        <CardHeader>
          <div className="flex items-center gap-2 text-brass">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <CardTitle>Funnel limit reached</CardTitle>
          </div>
          <CardDescription>
            {subscriptionPrice > 0
              ? 'Your Basic plan includes up to 5 funnels. Upgrade to Unlimited to create more.'
              : 'Your Starter plan includes 1 funnel. Upgrade to Basic or Unlimited to add more funnels.'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-border bg-secondary/50 p-4 text-sm tabular-data">
            <p className="font-medium text-foreground">
              Active funnels: {currentFunnelsCount} /{' '}
              {funnelLimit === Infinity ? 'Unlimited' : funnelLimit}
            </p>
            <p className="mt-1 text-muted-foreground">
              Current plan: {subscriptionPrice === 0 ? 'Starter (Free)' : `₹${subscriptionPrice}/month`}
            </p>
          </div>
          <Button asChild className="w-full">
            <Link href={`/agency/${agencyId}/billing`} onClick={() => setClose()}>
              Upgrade plan in billing
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const onSubmit = async (values: z.infer<typeof CreateFunnelFormSchema>) => {
    try {
      setError(null)
      if (!subAccountId) {
        setError('Subaccount ID is required.')
        return
      }

      const response = await upsertFunnel(
        subAccountId,
        { ...values, liveProducts: defaultData?.liveProducts || '[]' },
        defaultData?.id || v4()
      )

      if (!response) {
        throw new Error('Failed to save funnel.')
      }

      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `${mode === 'create' ? 'Created' : 'Updated'} funnel | ${response.name}`,
        subaccountId: subAccountId,
      })

      toast({
        title: mode === 'create' ? 'Funnel created' : 'Funnel updated',
        description: `${response.name} has been saved.`,
      })

      setClose()
      router.refresh()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save funnel details.'
      setError(message)
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: message,
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>{mode === 'create' ? 'Create funnel' : 'Update funnel settings'}</CardTitle>
        <CardDescription>
          Define the funnel name, subdomain slug, and favicon for publishing.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {error && (
              <div
                role="alert"
                className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </div>
            )}
            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Funnel name</FormLabel>
                  <FormControl>
                    <Input placeholder="Lead capture funnel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Short overview of this funnel goal."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="subDomainName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subdomain slug</FormLabel>
                  <FormControl>
                    <Input placeholder="client-offer" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="favicon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Favicon</FormLabel>
                  <FormControl>
                    <FileUpload
                      apiEndpoint="subaccountLogo"
                      value={field.value}
                      onchange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button className="mt-2 w-fit" disabled={isSubmitting} type="submit">
              {isSubmitting ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : mode === 'create' ? (
                'Create funnel'
              ) : (
                'Save changes'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default FunnelForm
