'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import React from 'react'
import { z } from 'zod'
import { useToast } from '@/hooks/use-toast'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form'
import { createMedia, seveActivityLogsNotification } from '@/lib/queries'
import { Input } from '../ui/input'
import FileUpload from '../global/file-upload'
import { Button } from '../ui/button'
<<<<<<< HEAD
import { useModal } from '@/providers/modal-provider'
import Loading from '../global/loading'
=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

type Props = {
  subaccountId: string
}

const formSchema = z.object({
<<<<<<< HEAD
  link: z.string().min(1, { message: 'Media file is required.' }),
  name: z.string().min(1, { message: 'File name is required.' }),
=======
  link: z.string().min(1, { message: 'Media File is required' }),
  name: z.string().min(1, { message: 'Name is required' }),
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
})

const UploadMediaForm = ({ subaccountId }: Props) => {
  const { toast } = useToast()
  const router = useRouter()
<<<<<<< HEAD
  const { setClose } = useModal()

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onSubmit',
    defaultValues: {
      link: '',
      name: '',
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await createMedia(subaccountId, values)
      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `Uploaded a media file | ${response.name}`,
        subaccountId,
      })

<<<<<<< HEAD
      toast({
        title: 'Media uploaded',
        description: `${response.name} is now available in your media bucket.`,
      })
      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: 'Could not upload media file. Please try again.',
=======
      toast({ title: 'Succes', description: 'Uploaded media' })
      router.refresh()
    } catch (error) {
      console.log(error)
      toast({
        variant: 'destructive',
        title: 'Failed',
        description: 'Could not uploaded media',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }
  }

  return (
    <Card className="w-full">
<<<<<<< HEAD
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Upload media asset</CardTitle>
        <CardDescription>
          Add images or PDFs for use across funnels and client pages.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
=======
      <CardHeader>
        <CardTitle>Media Information</CardTitle>
        <CardDescription>
          Please enter the details for your file
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Asset name</FormLabel>
                  <FormControl>
                    <Input placeholder="Hero banner photo" {...field} />
=======
                <FormItem className="flex-1">
                  <FormLabel>File Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Your agency name"
                      {...field}
                    />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="link"
              render={({ field }) => (
                <FormItem>
<<<<<<< HEAD
                  <FormLabel>Media file</FormLabel>
=======
                  <FormLabel>Media File</FormLabel>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="mt-2"
            >
              {form.formState.isSubmitting ? (
                <>
                  <Loading />
                  Uploading...
                </>
              ) : (
                'Save media asset'
              )}
=======
            <Button
              type="submit"
              className="mt-4"
            >
              Upload Media
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default UploadMediaForm
