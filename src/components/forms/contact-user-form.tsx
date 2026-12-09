'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { zodResolver } from '@hookform/resolvers/zod'
import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  Form,
  FormControl,
<<<<<<< HEAD
=======
  FormDescription,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { ContactUserFormSchema } from '@/lib/types'
import { seveActivityLogsNotification, upsertContact } from '@/lib/queries'
import { toast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import { useModal } from '@/providers/modal-provider'

interface ContactUserFormProps {
  subaccountId: string
}

const ContactUserForm: React.FC<ContactUserFormProps> = ({ subaccountId }) => {
  const { setClose, data } = useModal()
  const router = useRouter()
<<<<<<< HEAD

  const form = useForm<z.infer<typeof ContactUserFormSchema>>({
    mode: 'onBlur',
=======
  const form = useForm<z.infer<typeof ContactUserFormSchema>>({
    mode: 'onChange',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    resolver: zodResolver(ContactUserFormSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  })

  useEffect(() => {
    if (data.contact) {
      form.reset(data.contact)
    }
<<<<<<< HEAD
  }, [data, form])

  const isSubmitting = form.formState.isSubmitting
=======
  }, [data, form.reset])

  const isLoading = form.formState.isLoading
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const handleSubmit = async (
    values: z.infer<typeof ContactUserFormSchema>
  ) => {
    try {
      const response = await upsertContact({
        email: values.email,
        subAccountId: subaccountId,
        name: values.name,
      })
      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a contact | ${response?.name}`,
<<<<<<< HEAD
        subaccountId,
      })
      toast({
        title: 'Contact saved',
        description: `${response?.name || values.name} was added to contacts.`,
      })
      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: 'Could not save contact details. Please try again.',
=======
        subaccountId: subaccountId,
      })
      toast({
        title: 'Success',
        description: 'Saved funnel details',
      })
      setClose()
      router.refresh()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Oppse!',
        description: 'Could not save funnel details',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }
  }

  return (
<<<<<<< HEAD
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Contact details</CardTitle>
        <CardDescription>
          Store contact information to link customers with pipeline tickets.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
=======
    <Card className=" w-full">
      <CardHeader>
        <CardTitle>Contact Info</CardTitle>
        <CardDescription>
          You can assign tickets to contacts and set a value for each contact in
          the ticket.
        </CardDescription>
      </CardHeader>
      <CardContent>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
<<<<<<< HEAD
              disabled={isSubmitting}
=======
              disabled={isLoading}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
<<<<<<< HEAD
                  <FormLabel>Full name</FormLabel>
                  <FormControl>
                    <Input placeholder="Contact name" autoComplete="name" {...field} />
=======
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Name"
                      {...field}
                    />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
<<<<<<< HEAD
              disabled={isSubmitting}
=======
              disabled={isLoading}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
<<<<<<< HEAD
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="contact@company.example"
                      autoComplete="email"
=======
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Email"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

<<<<<<< HEAD
            <Button className="mt-2 w-fit" disabled={isSubmitting} type="submit">
              {isSubmitting ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : (
                'Save contact'
=======
            <Button
              className="mt-4"
              disabled={isLoading}
              type="submit"
            >
              {form.formState.isSubmitting ? (
                <Loading />
              ) : (
                'Save Contact Details!'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default ContactUserForm
