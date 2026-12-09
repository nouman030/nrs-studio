<<<<<<< HEAD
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
=======
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { v4 } from "uuid"

import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useRouter } from "next/navigation"

import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

import FileUpload from "../global/file-upload"
import { useToast } from "@/hooks/use-toast"
import { seveActivityLogsNotification, upsertSubAccount } from "@/lib/queries"

import Loading from "../global/loading"
import { useModal } from "@/providers/modal-provider"
import type { SubAccount } from "@prisma/client"
import { useEffect } from "react"
import { Lock } from "lucide-react"
import Link from "next/link"

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  companyEmail: z.string().email({ message: "Invalid email address." }),
  companyPhone: z.string().min(10, { message: "Phone number must be at least 10 digits." }),
  address: z.string().min(5, { message: "Address must be at least 5 characters." }),
  city: z.string().min(2, { message: "City must be at least 2 characters." }),
  subAccountLogo: z.string().url({ message: "Invalid logo URL." }),
  zipCode: z.string().min(5, { message: "Zip code must be at least 5 characters." }),
  state: z.string().min(2, { message: "State must be at least 2 characters." }),
  country: z.string().min(2, { message: "Country must be at least 2 characters." }),
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
})

interface SubAccountDetailsProps {
  agencyDetails?: string
  details?: Partial<SubAccount>
  userId: string
  userName: string
<<<<<<< HEAD
  subscriptionPrice?: number
  currentSubAccountsCount?: number
}

function SubAccountDetails({
  details = {},
  agencyDetails,
  userName,
  subscriptionPrice = 0,
  currentSubAccountsCount = 0,
=======
  subscriptionPrice: number
  currentSubAccountsCount: number
}

if (typeof window !== 'undefined') {
  console.error = () => {}; // Suppress console errors
  console.warn = () => {}; // Suppress console warnings
}

function SubAccountDetails({ 
  details = {}, 
  agencyDetails, 
  userId, 
  userName,
  subscriptionPrice,
  currentSubAccountsCount
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
}: SubAccountDetailsProps) {
  const { toast } = useToast()
  const { setClose } = useModal()
  const router = useRouter()

  const form = useForm<z.infer<typeof formSchema>>({
<<<<<<< HEAD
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
=======
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: details?.name || "",
      companyEmail: details?.companyEmail || "",
      companyPhone: details?.companyPhone || "",
      address: details?.address || "",
      city: details?.city || "",
      zipCode: details?.zipCode || "",
      state: details?.state || "",
      country: details?.country || "",
      subAccountLogo: details?.subAccountLogo || "",
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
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
=======
        createdAt: new Date(),
        updatedAt: new Date(),
        companyEmail: values.companyEmail,
        agencyId: agencyDetails || "",
        connectAccountId: "",
        goal: 5000,
      })

      if (!response) {
        throw new Error("No response from server.")
      }

      const notificationData = {
        agencyId: response.agencyId || agencyDetails,
        description: `${userName} | ${details?.id ? "updated" : "created"} sub account | ${response.name}`,
        subaccountId: response.id || details?.id,
      }

      if (!notificationData.agencyId || !notificationData.subaccountId) {
        throw new Error("Missing required IDs for activity log")
      }

      await seveActivityLogsNotification(notificationData)

      toast({
        title: details?.id ? "Subaccount Updated" : "Subaccount Created",
        description: `Subaccount  ${details?.id ? "updated" : "created"} successfully!`,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })

      setClose()
      router.refresh()
    } catch (error) {
<<<<<<< HEAD
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description:
          error instanceof Error
            ? error.message
            : `Could not ${details?.id ? 'update' : 'create'} subaccount.`,
=======
      console.error("Error in onSubmit:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : `Failed to ${details?.id ? "update" : "create"} subaccount. Try again later.`,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }
  }

  const isLoading = form.formState.isSubmitting

<<<<<<< HEAD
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
=======
  // Determine limits based on subscription price
  const getSubAccountLimit = () => {
    if (subscriptionPrice >= 50) return Infinity
    if (subscriptionPrice > 0 && subscriptionPrice < 50) return 10
    return 3 // No subscription
  }

  const subAccountLimit = getSubAccountLimit()
  const isUpgradeRequired = currentSubAccountsCount >= subAccountLimit

  if (isUpgradeRequired) {
    return (
      <Card className="w-full border-2 border-destructive/20">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <Lock className="h-5 w-5" />
            <CardTitle>Sub Account Limit Reached</CardTitle>
          </div>
          <CardDescription className="text-destructive/80">
            {subscriptionPrice >= 50 
              ? "You've reached the maximum number of sub accounts allowed."
              : subscriptionPrice > 0 && subscriptionPrice < 50
              ? "Your current plan allows up to 10 sub accounts. To add more, please upgrade your agency plan."
              : "Your free plan allows up to 3 sub accounts. To add more, please upgrade your agency plan."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-destructive/10 p-4">
            <p className="text-sm text-destructive">
              Current sub accounts: {currentSubAccountsCount}/{subAccountLimit === Infinity ? '∞' : subAccountLimit}
            </p>
            <p className="text-sm text-destructive mt-1">
              Current plan: {subscriptionPrice === 0 ? 'Free' : `₹${subscriptionPrice}/month`}
            </p>
          </div>
          <Button asChild className="w-full bg-destructive hover:bg-destructive/90">
            <Link href={`/agency/${agencyDetails}/billing`}>
              Upgrade Now
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

<<<<<<< HEAD
  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Subaccount details</CardTitle>
        <CardDescription>
          Configure client contact details and brand mark for this workspace.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
=======
  if (typeof window !== 'undefined') {
    console.error = () => {}; // Suppress console errors
    console.warn = () => {}; // Suppress console warnings
  }
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Sub Account Information</CardTitle>
        <CardDescription>Please enter business details</CardDescription>
      </CardHeader>
      <CardContent>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="subAccountLogo"
              render={({ field }) => (
                <FormItem>
<<<<<<< HEAD
                  <FormLabel>Client logo</FormLabel>
=======
                  <FormLabel>Account Logo</FormLabel>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD

            <div className="grid gap-4 md:grid-cols-2">
=======
            <div className="flex md:flex-row gap-4">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
<<<<<<< HEAD
                  <FormItem>
                    <FormLabel>Account name</FormLabel>
                    <FormControl>
                      <Input required placeholder="Client business name" {...field} />
=======
                  <FormItem className="flex-1">
                    <FormLabel>Account Name</FormLabel>
                    <FormControl>
                      <Input required placeholder="Your agency name" {...field} />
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
                    <FormLabel>Account email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="client@company.example"
                        {...field}
                      />
=======
                  <FormItem className="flex-1">
                    <FormLabel>Account Email</FormLabel>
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
                control={form.control}
                name="companyPhone"
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel>Account Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Phone" required {...field} />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
<<<<<<< HEAD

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

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
<<<<<<< HEAD
                  <FormLabel>Street address</FormLabel>
                  <FormControl>
                    <Input required placeholder="Street and building" {...field} />
=======
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input required placeholder="123 st..." {...field} />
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
                control={form.control}
                name="city"
                render={({ field }) => (
<<<<<<< HEAD
                  <FormItem>
=======
                  <FormItem className="flex-1">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                  <FormItem>
=======
                  <FormItem className="flex-1">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
                  <FormItem>
                    <FormLabel>Postal code</FormLabel>
                    <FormControl>
                      <Input required placeholder="Postal code" {...field} />
=======
                  <FormItem className="flex-1">
                    <FormLabel>Zipcode</FormLabel>
                    <FormControl>
                      <Input required placeholder="Zipcode" {...field} />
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
<<<<<<< HEAD

            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : (
                'Save subaccount details'
              )}
=======
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loading /> : "Save Account Information"}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default SubAccountDetails
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
