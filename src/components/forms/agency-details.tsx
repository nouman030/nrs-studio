<<<<<<< HEAD
'use client'

import type { Agency } from '@prisma/client'
import { useForm } from 'react-hook-form'
import React, { useEffect, useState } from 'react'
import { v4 } from 'uuid'
import { useRouter } from 'next/navigation'
=======
"use client"
import type { Agency } from "@prisma/client"
import { useForm } from "react-hook-form"
import React, { useEffect, useState } from "react"
import { NumberInput } from "@tremor/react"
import { v4 } from "uuid"

import { useRouter } from "next/navigation"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
} from '../ui/alert-dialog'
import { zodResolver } from '@hookform/resolvers/zod'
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
  seveActivityLogsNotification,
  updateAgencyDetails,
  upsertAgency,
} from '@/lib/queries'
import { Button } from '../ui/button'
import Loading from '../global/loading'
=======
} from "../ui/alert-dialog"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { useToast } from "@/hooks/use-toast"

import * as z from "zod"
import FileUpload from "../global/file-upload"
import { Input } from "../ui/input"
import { Switch } from "../ui/switch"
import { deleteAgency, initUser, seveActivityLogsNotification, updateAgencyDetails, upsertAgency } from "@/lib/queries"
import { Button } from "../ui/button"
import Loading from "../global/loading"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

type Props = {
  data?: Partial<Agency>
}

const FormSchema = z.object({
<<<<<<< HEAD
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
  agencyLogo: z.string().url({ message: 'Please upload a valid agency logo.' }),
=======
  name: z.string().min(2, { message: "Agency name must be at least 2 characters." }),
  companyEmail: z.string().email({ message: "Invalid email address." }),
  companyPhone: z.string().min(10, { message: "Phone number must be at least 10 digits." }),
  whiteLabel: z.boolean(),
  address: z.string().min(5, { message: "Address must be at least 5 characters." }),
  city: z.string().min(2, { message: "City must be at least 2 characters." }),
  zipCode: z.string().min(5, { message: "Zip code must be at least 5 characters." }),
  state: z.string().min(2, { message: "State must be at least 2 characters." }),
  country: z.string().min(2, { message: "Country must be at least 2 characters." }),
  agencyLogo: z.string().url({ message: "Invalid URL for agency logo." }),
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
})

const AgencyDetails = ({ data }: Props) => {
  const { toast } = useToast()
  const router = useRouter()
  const [deletingAgency, setDeletingAgency] = useState(false)
<<<<<<< HEAD
  const [goalValue, setGoalValue] = useState<number>(data?.goal || 5)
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

=======
  const form = useForm<z.infer<typeof FormSchema>>({
    mode: "onChange",
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: data?.name,
      companyEmail: data?.companyEmail,
      companyPhone: data?.companyPhone,
      whiteLabel: data?.whiteLabel || false,
      address: data?.address,
      city: data?.city,
      zipCode: data?.zipCode,
      state: data?.state,
      country: data?.country,
      agencyLogo: data?.agencyLogo,
    },
  })
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  const isLoading = form.formState.isSubmitting

  useEffect(() => {
    if (data) {
<<<<<<< HEAD
      form.reset({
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
      if (data.goal) setGoalValue(data.goal)
    }
  }, [data, form])

  const handleSubmit = async (values: z.infer<typeof FormSchema>) => {
    try {
      await initUser({ role: 'AGENCY_OWNER' })
=======
      form.reset(data)
    }

    // Suppress console errors and warnings
    if (typeof window !== "undefined") {
      console.error = () => {} // Suppress console errors
      console.warn = () => {} // Suppress console warnings
    }
  }, [data])

  const handleSubmit = async (values: z.infer<typeof FormSchema>) => {
    try {
      let custId
      if (!data?.id) {
        const bodyData = {
          email: values.companyEmail,
          name: values.name,
          shipping: {
            address: {
              city: values.city,
              country: values.country,
              line1: values.address,
              postal_code: values.zipCode,
              state: values.state,
            },
            name: values.name,
          },
          address: {
            city: values.city,
            country: values.country,
            line1: values.address,
            postal_code: values.zipCode,
            state: values.state,
          },
        }

        // Uncomment this section when ready to integrate with Stripe
        // const customerResponse = await fetch('/api/stripe/create-customer', {
        //   method: 'POST',
        //   headers: {
        //     'Content-Type': 'application/json',
        //   },
        //   body: JSON.stringify(bodyData),
        // })
        // const customerData: { customerId: string } = await customerResponse.json()
        // custId = customerData.customerId
      }

      const newUserData = await initUser({ role: "AGENCY_OWNER" })
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

      const agencyData = {
        id: data?.id ? data.id : v4(),
        customerId: data?.customerId ? data.customerId : v4(),
        address: values.address,
        agencyLogo: values.agencyLogo,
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
<<<<<<< HEAD
        connectAccountId: data?.connectAccountId || '',
        goal: data?.goal || 5,
      }

      await upsertAgency(agencyData)

      toast({
        title: data?.id ? 'Agency updated' : 'Agency created',
        description: data?.id
          ? 'Your agency settings have been saved.'
          : 'Your agency workspace is ready.',
      })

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
    if (!data?.id || goalValue < 1) return
    setSavingGoal(true)
    try {
      await updateAgencyDetails(data.id, { goal: goalValue })
      await seveActivityLogsNotification({
        agencyId: data.id,
        description: `Updated the agency goal to | ${goalValue} subaccounts`,
        subaccountId: undefined,
      })
      toast({
        title: 'Goal updated',
        description: `Target set to ${goalValue} client subaccounts.`,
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
      toast({
        title: 'Agency deleted',
        description: 'Your agency and all associated subaccounts were removed.',
      })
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
=======
        connectAccountId: data?.connectAccountId || "",
        goal: data?.goal || 5,
      }

      const response = await upsertAgency(agencyData)

      toast({
        title: data?.id ? "Updated Agency" : "Created Agency",
      })

      router.refresh()
    } catch (error) {
      console.log(error)
      toast({
        variant: "destructive",
        title: "Oops!",
        description: `Could not ${data?.id ? "update" : "create"} your agency`,
      })
    }
  }
  const handleDeleteAgency = async () => {
    if (!data?.id) return
    setDeletingAgency(true)
    //WIP: discontinue the subscription
    try {
      const response = await deleteAgency(data.id)
      toast({
        title: "Deleted Agency",
        description: "Deleted your agency and all subaccounts",
      })
      router.refresh()
    } catch (error) {
      console.log(error)
      toast({
        variant: "destructive",
        title: "Oppse!",
        description: "could not delete your agency ",
      })
    }
    setDeletingAgency(false)
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  }

  return (
    <AlertDialog>
      <Card className="w-full">
<<<<<<< HEAD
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
=======
        <CardHeader>
          <CardTitle>Agency Information</CardTitle>
          <CardDescription>
            {data?.id ? "Edit your" : "Create an"} agency for your business. You can edit agency settings later from the
            agency settings tab.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              <FormField
                disabled={isLoading}
                control={form.control}
                name="agencyLogo"
                render={({ field }) => (
                  <FormItem>
<<<<<<< HEAD
                    <FormLabel>Agency logo</FormLabel>
                    <FormControl>
                      <FileUpload
                        apiEndpoint="agencyLogo"
                        onchange={field.onChange}
                        value={field.value}
                      />
=======
                    <FormLabel>Agency Logo</FormLabel>
                    <FormControl>
                      <FileUpload apiEndpoint="agencyLogo" onchange={field.onChange} value={field.value} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
<<<<<<< HEAD

              <div className="grid gap-4 md:grid-cols-2">
=======
              <div className="flex md:flex-row gap-4">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="name"
                  render={({ field }) => (
<<<<<<< HEAD
                    <FormItem>
                      <FormLabel>Agency name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Northwind Digital"
                          autoComplete="organization"
                          {...field}
                        />
=======
                    <FormItem className="flex-1">
                      <FormLabel>Agency Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your agency name" {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="companyEmail"
                  render={({ field }) => (
<<<<<<< HEAD
                    <FormItem>
                      <FormLabel>Company email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="ops@agency.example"
                          autoComplete="email"
                          {...field}
                        />
=======
                    <FormItem className="flex-1">
                      <FormLabel>Agency Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="flex md:flex-row gap-4">
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="companyPhone"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Agency Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Phone" {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                disabled={isLoading}
                control={form.control}
<<<<<<< HEAD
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

=======
                name="whiteLabel"
                render={({ field }) => {
                  return (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border gap-4 p-4">
                      <div>
                        <FormLabel>Whitelabel Agency</FormLabel>
                        <FormDescription>
                          Turning on whilelabel mode will show your agency logo to all sub accounts by default. You can
                          overwrite this functionality through sub account settings.
                        </FormDescription>
                      </div>

                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )
                }}
              />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              <FormField
                disabled={isLoading}
                control={form.control}
                name="address"
                render={({ field }) => (
<<<<<<< HEAD
                  <FormItem>
                    <FormLabel>Street address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Street and building"
                        autoComplete="street-address"
                        {...field}
                      />
=======
                  <FormItem className="flex-1">
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 st..." {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
<<<<<<< HEAD

              <div className="grid gap-4 md:grid-cols-3">
=======
              <div className="flex md:flex-row gap-4">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                <FormField
                  disabled={isLoading}
                  control={form.control}
                  name="city"
                  render={({ field }) => (
<<<<<<< HEAD
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="City" autoComplete="address-level2" {...field} />
=======
                    <FormItem className="flex-1">
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="City" {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input placeholder="State" autoComplete="address-level1" {...field} />
=======
                    <FormItem className="flex-1">
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input placeholder="State" {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                    <FormItem>
                      <FormLabel>Postal code</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Postal code"
                          autoComplete="postal-code"
                          {...field}
                        />
=======
                    <FormItem className="flex-1">
                      <FormLabel>Zipcpde</FormLabel>
                      <FormControl>
                        <Input placeholder="Zipcode" {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              <FormField
                disabled={isLoading}
                control={form.control}
                name="country"
                render={({ field }) => (
<<<<<<< HEAD
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input placeholder="Country" autoComplete="country-name" {...field} />
=======
                  <FormItem className="flex-1">
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input placeholder="Country" {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
<<<<<<< HEAD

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
=======
              {data?.id && (
                <div className="flex flex-col gap-2">
                  <FormLabel>Create A Goal</FormLabel>
                  <FormDescription>
                    ✨ Create a goal for your agency. As your business grows your goals grow too so dont forget to set
                    the bar higher!
                  </FormDescription>
                  <NumberInput
                    defaultValue={data?.goal}
                    onValueChange={async (val) => {
                      if (!data?.id) return
                      await updateAgencyDetails(data.id, { goal: val })
                      await seveActivityLogsNotification({
                        agencyId: data.id,
                        description: `Updated the agency goal to | ${val} Sub Account`,
                        subaccountId: undefined,
                      })
                      router.refresh()
                    }}
                    min={1}
                    className="bg-background !border !border-input"
                    placeholder="Sub Account Goal"
                  />
                </div>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading ? <Loading /> : (data?.id ? "Update" : "Create") + " Agency Information"}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              </Button>
            </form>
          </Form>

          {data?.id && (
<<<<<<< HEAD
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
                  value={goalValue}
                  onChange={(e) => setGoalValue(Number(e.target.value) || 1)}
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
=======
            <div className="flex flex-row items-center justify-between rounded-lg border border-destructive gap-4 p-4 mt-4">
              <div>
                <div>Danger Zone</div>
              </div>
              <div className="text-muted-foreground">
                Deleting your agency cannpt be undone. This will also delete all sub accounts and all data related to
                your sub accounts. Sub accounts will no longer have access to funnels, contacts etc.
              </div>
              <AlertDialogTrigger
                disabled={isLoading || deletingAgency}
                className="text-red-600 p-2 text-center mt-2 rounded-md hove:bg-red-600 hover:text-white whitespace-nowrap"
              >
                {deletingAgency ? "Deleting..." : "Delete Agency"}
              </AlertDialogTrigger>
            </div>
          )}
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="text-left">Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription className="text-left">
                This action cannot be undone. This will permanently delete the Agency account and all related sub
                accounts.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex items-center">
              <AlertDialogCancel className="mb-2">Cancel</AlertDialogCancel>
              <AlertDialogAction
                disabled={deletingAgency}
                className="bg-destructive hover:bg-destructive"
                onClick={handleDeleteAgency}
              >
                Delete
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </CardContent>
      </Card>
    </AlertDialog>
  )
}

export default AgencyDetails
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
