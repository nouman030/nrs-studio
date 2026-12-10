'use client'

import React from 'react'
import { z } from 'zod'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '../ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select'
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { seveActivityLogsNotification, sendInvitation } from '@/lib/queries'
import { useToast } from '@/hooks/use-toast'
import { useModal } from '@/providers/modal-provider'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'
import Link from 'next/link'

interface SendInvitationProps {
  agencyId: string
  teamMembersCount: number
  subscriptionPrice: number
}

const SendInvitation: React.FC<SendInvitationProps> = ({
  agencyId,
  teamMembersCount,
  subscriptionPrice,
}) => {
  const { toast } = useToast()
  const { setClose } = useModal()
  const router = useRouter()

  const userDataSchema = z.object({
    email: z.string().email({ message: 'Enter a valid email address.' }),
    role: z.enum(['AGENCY_ADMIN', 'SUBACCOUNT_USER', 'SUBACCOUNT_GUEST']),
  })

  const form = useForm<z.infer<typeof userDataSchema>>({
    resolver: zodResolver(userDataSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      role: 'SUBACCOUNT_USER',
    },
  })

  const onSubmit = async (values: z.infer<typeof userDataSchema>) => {
    try {
      const res = await sendInvitation(values.role, values.email, agencyId)
      await seveActivityLogsNotification({
        agencyId,
        description: `Invited ${res.email}`,
        subaccountId: undefined,
      })
      toast({
        title: 'Invitation sent',
        description: `Sent workspace invitation to ${res.email}.`,
      })
      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Invitation failed',
        description:
          'Could not send invitation. If this email already has a pending invite, remove it first or try another address.',
      })
    }
  }

  const teamLimit =
    subscriptionPrice >= 100 ? Infinity : subscriptionPrice > 0 ? 10 : 2
  const isUpgradeRequired = teamMembersCount >= teamLimit

  if (isUpgradeRequired) {
    return (
      <Card className="border-brass/40 bg-card">
        <CardHeader>
          <div className="flex items-center gap-2 text-brass">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <CardTitle>Team member limit reached</CardTitle>
          </div>
          <CardDescription>
            Your current plan supports up to {teamLimit} team members. Upgrade your subscription to
            invite more teammates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border border-border bg-secondary/50 p-4 text-sm tabular-data">
            <p className="font-medium text-foreground">
              Team members: {teamMembersCount} / {teamLimit}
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

  return (
    <Card>
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Invite team member</CardTitle>
        <CardDescription>
          Send an invitation email and assign the member&apos;s initial workspace role.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="teammate@agency.example"
                      autoComplete="email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Workspace role</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(value)}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select user role..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="AGENCY_ADMIN">Agency Admin</SelectItem>
                      <SelectItem value="SUBACCOUNT_USER">Subaccount User</SelectItem>
                      <SelectItem value="SUBACCOUNT_GUEST">Subaccount Guest</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button disabled={form.formState.isSubmitting} type="submit">
              {form.formState.isSubmitting ? (
                <>
                  <Loading />
                  Sending...
                </>
              ) : (
                'Send invitation'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default SendInvitation
