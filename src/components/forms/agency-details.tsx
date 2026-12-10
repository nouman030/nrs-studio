'use client'

import type { Agency } from '@prisma/client'
import { useForm } from 'react-hook-form'
import React, { useEffect, useState } from 'react'
import { v4 } from 'uuid'
import { useRouter } from 'next/navigation'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog'
import { zodResolver } from '@/lib/zod-resolver'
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'
import { useToast } from '@/hooks/use-toast'
import * as z from 'zod'
import FileUpload from '../global/file-upload'
import { Input } from '../ui/input'
import { Switch } from '../ui/switch'
import {
  deleteAgency,
  initUser,
  updateAgencyDetails,
  upsertAgency,
} from '@/lib/queries'
import { Button } from '../ui/button'
import Loading from '../global/loading'

type Props = {
  data?: Partial<Agency>
}

const FormSchema = z.object({
  name: z
    .string()
    .min(2, { message: 'Agency name must be at least 2 characters.' }),
  companyEmail: z.string().email({ message: 'Invalid email address.' }),
  companyPhone: z
    .string()
    .min(10, { message: 'Phone number must be at least 10 digits.' }),
  whiteLabel: z.boolean(),
  address: z
    .string()
    .min(5, { message: 'Address must be at least 5 characters.' }),
  city: z.string().min(2, { message: 'City must be at least 2 characters.' }),
  zipCode: z
    .string()
    .min(5, { message: 'Postal code must be at least 5 characters.' }),
  state: z.string().min(2, { message: 'State must be at least 2 characters.' }),
  country: z
    .string()
    .min(2, { message: 'Country must be at least 2 characters.' }),
  agencyLogo: z.string().optional().default(''),
})

const AgencyDetails = ({ data }: Props) => {
  const { toast } = useToast()
  const router = useRouter()
  const [deletingAgency, setDeletingAgency] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [goalInput, setGoalInput] = useState<string>(String(data?.goal || 5))
  const [savingGoal, setSavingGoal] = useState(false)

  const form = useForm<z.infer<typeof FormSchema>>({
    mode: 'onBlur',
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: data?.name || '',
      companyEmail: data?.companyEmail || '',
      companyPhone: data?.companyPhone || '',
      whiteLabel: data?.whiteLabel || false,
      address: data?.address || '',
      city: data?.city || '',
      zipCode: data?.zipCode || '',
      state: data?.state || '',
      country: data?.country || '',
      agencyLogo: data?.agencyLogo || '',
    },
  })

  const { reset } = form
  const isLoading = form.formState.isSubmitting

  useEffect(() => {
    if (data) {
      reset({
        name: data.name || '',
        companyEmail: data.companyEmail || '',
        companyPhone: data.companyPhone || '',
        whiteLabel: data.whiteLabel || false,
        address: data.address || '',
        city: data.city || '',
        zipCode: data.zipCode || '',
        state: data.state || '',
        country: data.country || '',
        agencyLogo: data.agencyLogo || '',
      })
      if (data.goal) setGoalInput(String(data.goal))
    }
  }, [data, reset])

  const handleSubmit = async (values: z.infer<typeof FormSchema>) => {
    try {
      const normalizedLogo = values.agencyLogo?.trim() || '/assets/nrs.svg'

      if (data?.id) {
        const updatedAgency = await updateAgencyDetails(data.id, {
          name: values.name,
          companyEmail: values.companyEmail,
          companyPhone: values.companyPhone,
          whiteLabel: values.whiteLabel,
          address: values.address,
          city: values.city,
          zipCode: values.zipCode,
          state: values.state,
          country: values.country,
          agencyLogo: normalizedLogo,
        })
        if (!updatedAgency) {
          throw new Error('Could not save agency details.')
        }

        toast({
          title: 'Agency updated',
          description: 'Your agency settings have been saved.',
        })
        router.refresh()
        return
      }

      await initUser({ role: 'AGENCY_OWNER' })

      const agencyData = {
        id: v4(),
        customerId: data?.customerId ? data.customerId : v4(),
        address: values.address,
        agencyLogo: normalizedLogo,
        city: values.city,
        companyPhone: values.companyPhone,
        country: values.country,
        name: values.name,
        state: values.state,
        whiteLabel: values.whiteLabel,
        zipCode: values.zipCode,
        createdAt: data?.createdAt || new Date(),
        updatedAt: new Date(),
        companyEmail: values.companyEmail,
        connectAccountId: data?.connectAccountId || '',
        goal: data?.goal || 5,
      }

      const savedAgency = await upsertAgency(agencyData)
      if (!savedAgency) {
        throw new Error('Could not save agency details.')
      }

      toast({
        title: 'Agency created',
        description: 'Your agency workspace is ready.',
      })

      router.push(`/agency/${savedAgency.id}`)
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: `Could not ${data?.id ? 'update' : 'create'} your agency. Check all fields and try again.`,
      })
    }
  }

  const handleSaveGoal = async () => {
    if (!data?.id) return
    const parsedGoal = Math.floor(Number(goalInput))
    if (!goalInput.trim() || !Number.isFinite(parsedGoal) || parsedGoal < 1) {
      toast({
        variant: 'destructive',
        title: 'Invalid goal',
        description: 'Enter a target of at least 1 client subaccount.',
      })
      return
    }
    setGoalInput(String(parsedGoal))
    setSavingGoal(true)
    try {
      await updateAgencyDetails(data.id, { goal: parsedGoal })
      toast({
        title: 'Goal updated',
        description: `Target set to ${parsedGoal} client subaccounts.`,
      })
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Goal update failed',
        description: 'Could not update the agency goal. Try again.',
      })
    } finally {
      setSavingGoal(false)
    }
  }

  const handleDeleteAgency = async () => {
    if (!data?.id) return
    setDeletingAgency(true)
    try {
      await deleteAgency(data.id)
      setDeleteDialogOpen(false)
      toast({
        title: 'Agency deleted',
        description: 'Your agency and all associated subaccounts were removed.',
      })
      router.push('/agency')
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Delete failed',
        description: 'Could not delete your agency. Please try again.',
      })
    } finally {
      setDeletingAgency(false)
    }
  }

  return (
    <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
      <Card className="w-full">
        <CardHeader className="border-b border-border pb-5">
          <CardTitle>Agency information</CardTitle>
          <CardDescription>
            {data?.id
              ? 'Manage your agency profile, white label behavior, and client target.'
              : 'Enter your core agency details to initialize your multi-client workspace.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
              <FormField
                disabled={isLoading}
                control={form.control}
                name="agencyLogo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agency logo</FormLabel>
                    <FormControl>
                      <FileUpload
                        apiEndpoint="agencyLogo"
                        onchange={field.onChange}
                        value={field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agency name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Northwind Digital"
                          autoComplete="organization"
                          {...field}
                        />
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
                      <FormLabel>Company email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="ops@agency.example"
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                disabled={isLoading}
                control={form.control}
                name="companyPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone number</FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="+91 98765 43210"
                        autoComplete="tel"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                disabled={isLoading}
                control={form.control}
                name="whiteLabel"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between gap-4 rounded-lg border border-border bg-secondary/40 p-4">
                    <div className="space-y-1">
                      <FormLabel className="text-sm font-semibold">
                        White label mode
                      </FormLabel>
                      <FormDescription>
                        Display your agency logo across client subaccounts by default unless
                        overridden per account.
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                disabled={isLoading}
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Street and building"
                        autoComplete="street-address"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-4 md:grid-cols-3">
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="City" autoComplete="address-level2" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input placeholder="State" autoComplete="address-level1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postal code</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Postal code"
                          autoComplete="postal-code"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                disabled={isLoading}
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input placeholder="Country" autoComplete="country-name" {...field} />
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
                ) : data?.id ? (
                  'Save agency settings'
                ) : (
                  'Create agency workspace'
                )}
              </Button>
            </form>
          </Form>

          {data?.id && (
            <div className="space-y-3 border-t border-border pt-6">
              <div>
                <label htmlFor="agency-goal-input" className="text-sm font-semibold">
                  Subaccount capacity goal
                </label>
                <p className="text-sm text-muted-foreground">
                  Track how many client subaccounts you aim to manage inside this workspace.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Input
                  id="agency-goal-input"
                  type="number"
                  min={1}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleSaveGoal()
                    }
                  }}
                  className="max-w-[180px] tabular-data"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={savingGoal}
                  onClick={handleSaveGoal}
                >
                  {savingGoal ? 'Updating...' : 'Update goal'}
                </Button>
              </div>
            </div>
          )}

          {data?.id && (
            <div className="flex flex-col justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-destructive">Danger zone</p>
                <p className="text-sm text-muted-foreground">
                  Deleting your agency permanently removes all subaccounts, funnels, pipelines, and
                  contacts.
                </p>
              </div>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={isLoading || deletingAgency}
                  className="shrink-0"
                >
                  {deletingAgency ? 'Deleting...' : 'Delete agency'}
                </Button>
              </AlertDialogTrigger>
            </div>
          )}

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete agency permanently?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. All client subaccounts, funnels, pipelines, and team
                records under this agency will be permanently deleted.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                disabled={deletingAgency}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDeleteAgency}
              >
                Delete agency
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </CardContent>
      </Card>
    </AlertDialog>
  )
}

export default AgencyDetails
