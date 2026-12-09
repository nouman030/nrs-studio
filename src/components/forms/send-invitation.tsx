'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
import { useModal } from '@/providers/modal-provider'
import { useRouter } from 'next/navigation'
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Lock } from 'lucide-react'
import Link from 'next/link'

interface SendInvitationProps {
  agencyId: string
  teamMembersCount: number
  subscriptionPrice: number
}

<<<<<<< HEAD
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
=======
const SendInvitation: React.FC<SendInvitationProps> = ({ 
  agencyId, 
  teamMembersCount,
  subscriptionPrice 
}) => {
  const { toast } = useToast()
  const userDataSchema = z.object({
    email: z.string().email(),
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    role: z.enum(['AGENCY_ADMIN', 'SUBACCOUNT_USER', 'SUBACCOUNT_GUEST']),
  })

  const form = useForm<z.infer<typeof userDataSchema>>({
    resolver: zodResolver(userDataSchema),
<<<<<<< HEAD
    mode: 'onBlur',
=======
    mode: 'onChange',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    defaultValues: {
      email: '',
      role: 'SUBACCOUNT_USER',
    },
  })

  const onSubmit = async (values: z.infer<typeof userDataSchema>) => {
    try {
      const res = await sendInvitation(values.role, values.email, agencyId)
      await seveActivityLogsNotification({
<<<<<<< HEAD
        agencyId,
=======
        agencyId: agencyId,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        description: `Invited ${res.email}`,
        subaccountId: undefined,
      })
      toast({
<<<<<<< HEAD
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
=======
        title: 'Success',
        description: 'Created and sent invitation',
      })
    } catch (error) {
      console.log(error)
      toast({
        variant: 'destructive',
        title: 'Oppse!',
        description: 'Invitation already sent to this email , but now it is updated Role',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }
  }

<<<<<<< HEAD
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
=======
  const isUpgradeRequired = teamMembersCount >= 5 && subscriptionPrice < 50 || subscriptionPrice === 0

  if (isUpgradeRequired) {
    return (
      <Card className="border-2 border-destructive/20">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <Lock className="h-5 w-5" />
            <CardTitle>Team Member Limit Reached</CardTitle>
          </div>
          <CardDescription className="text-destructive/80">
            Your current plan allows up to 5 team members. To add more team members, please upgrade your agency plan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-destructive/10 p-4">
            <p className="text-sm text-destructive">
              Current team members: {teamMembersCount}/5
            </p>
            <p className="text-sm text-destructive mt-1">
              Current plan: ₹{subscriptionPrice}/month
            </p>
          </div>
          <Button asChild className="w-full bg-destructive hover:bg-destructive/90">
            <Link href={`/agency/${agencyId}/billing`}>
              Upgrade Now
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
<<<<<<< HEAD
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Invite team member</CardTitle>
        <CardDescription>
          Send an invitation email and assign the member&apos;s initial workspace role.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
=======
      <CardHeader>
        <CardTitle>Invitation</CardTitle>
        <CardDescription>
          An invitation will be sent to the user. Users who already have an
          invitation sent out to their email, will not receive another
          invitation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-6"
          >
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <FormField
              disabled={form.formState.isSubmitting}
              control={form.control}
              name="email"
              render={({ field }) => (
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="teammate@agency.example"
                      autoComplete="email"
=======
                <FormItem className="flex-1">
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Email"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Workspace role</FormLabel>
=======
                <FormItem className="flex-1">
                  <FormLabel>User role</FormLabel>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                      <SelectItem value="SUBACCOUNT_USER">Subaccount User</SelectItem>
                      <SelectItem value="SUBACCOUNT_GUEST">Subaccount Guest</SelectItem>
=======
                      <SelectItem value="SUBACCOUNT_USER">
                        Sub Account User
                      </SelectItem>
                      <SelectItem value="SUBACCOUNT_GUEST">
                        Sub Account Guest
                      </SelectItem>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
<<<<<<< HEAD
            <Button disabled={form.formState.isSubmitting} type="submit">
              {form.formState.isSubmitting ? (
                <>
                  <Loading />
                  Sending...
                </>
              ) : (
                'Send invitation'
              )}
=======
            <Button
              disabled={form.formState.isSubmitting}
              type="submit"
            >
              {form.formState.isSubmitting ? <Loading /> : 'Send Invitation'}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default SendInvitation
