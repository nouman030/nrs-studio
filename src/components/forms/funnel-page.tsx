'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import React, { useEffect } from 'react'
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
<<<<<<< HEAD
=======

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { useToast } from '@/hooks/use-toast'
import { FunnelPage } from '@prisma/client'
import { FunnelPageSchema } from '@/lib/types'
import {
  deleteFunnelePage,
  getFunnels,
  seveActivityLogsNotification,
  upsertFunnelPage,
} from '@/lib/queries'
import { useRouter } from 'next/navigation'
<<<<<<< HEAD
import { useModal } from '@/providers/modal-provider'
import { v4 } from 'uuid'
import { CopyPlus, Trash2 } from 'lucide-react'
=======
import { v4 } from 'uuid'
import { CopyPlusIcon, Trash } from 'lucide-react'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

interface CreateFunnelPageProps {
  defaultData?: FunnelPage
  funnelId: string
  order: number
  subaccountId: string
}

const CreateFunnelPage: React.FC<CreateFunnelPageProps> = ({
  defaultData,
  funnelId,
  order,
  subaccountId,
}) => {
  const { toast } = useToast()
  const router = useRouter()
<<<<<<< HEAD
  const { setClose } = useModal()

  const form = useForm<z.infer<typeof FunnelPageSchema>>({
    resolver: zodResolver(FunnelPageSchema),
    mode: 'onBlur',
    defaultValues: {
      name: defaultData?.name || '',
      pathName: defaultData?.pathName || '',
=======
  //ch
  const form = useForm<z.infer<typeof FunnelPageSchema>>({
    resolver: zodResolver(FunnelPageSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      pathName: '',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    },
  })

  useEffect(() => {
    if (defaultData) {
<<<<<<< HEAD
      form.reset({
        name: defaultData.name,
        pathName: defaultData.pathName,
      })
    }
  }, [defaultData, form])

  const onSubmit = async (values: z.infer<typeof FunnelPageSchema>) => {
    if (order !== 0 && !values.pathName) {
      return form.setError('pathName', {
        message:
          "Pages after the landing step require a path slug (for example, 'checkout').",
      })
    }
=======
      form.reset({ name: defaultData.name, pathName: defaultData.pathName })
    }
  }, [defaultData])

  const onSubmit = async (values: z.infer<typeof FunnelPageSchema>) => {
    if (order !== 0 && !values.pathName)
      return form.setError('pathName', {
        message:
          "Pages other than the first page in the funnel require a path name example 'secondstep'.",
      })
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    try {
      const response = await upsertFunnelPage(
        subaccountId,
        {
          ...values,
          id: defaultData?.id || v4(),
<<<<<<< HEAD
          order: defaultData?.order ?? order,
=======
          order: defaultData?.order || order,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
          pathName: values.pathName || '',
        },
        funnelId
      )

      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a funnel page | ${response?.name}`,
<<<<<<< HEAD
        subaccountId,
      })

      toast({
        title: 'Funnel page saved',
        description: `${response?.name || values.name} has been saved.`,
      })
      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: 'Could not save funnel page details.',
=======
        subaccountId: subaccountId,
      })

      toast({
        title: 'Success',
        description: 'Saves Funnel Page Details',
      })
      router.refresh()
    } catch (error) {
      console.log(error)
      toast({
        variant: 'destructive',
        title: 'Oppse!',
        description: 'Could Save Funnel Page Details',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })
    }
  }

  return (
    <Card>
<<<<<<< HEAD
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Funnel step details</CardTitle>
        <CardDescription>
          Steps execute in order. Drag steps in the sidebar to reorder the sequence.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
=======
      <CardHeader>
        <CardTitle>Funnel Page</CardTitle>
        <CardDescription>
          Funnel pages are flow in the order they are created by default. You
          can move them around to change their order.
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
              name="name"
              render={({ field }) => (
<<<<<<< HEAD
                <FormItem>
                  <FormLabel>Step name</FormLabel>
                  <FormControl>
                    <Input placeholder="Landing step" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              disabled={form.formState.isSubmitting || order === 0}
              control={form.control}
              name="pathName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Path slug</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={order === 0 ? 'Root path (/)' : 'offer-step'}
                      {...field}
                      value={(field.value || '').toLowerCase()}
=======
                <FormItem className="flex-1">
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Name"
                      {...field}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
<<<<<<< HEAD

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <Button disabled={form.formState.isSubmitting} type="submit">
                {form.formState.isSubmitting ? (
                  <>
                    <Loading />
                    Saving...
                  </>
                ) : (
                  'Save step'
                )}
              </Button>

              {defaultData?.id && (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Duplicate funnel step"
                    disabled={form.formState.isSubmitting}
                    type="button"
                    onClick={async () => {
                      const response = await getFunnels(subaccountId)
                      const lastFunnelPage =
                        response.find((funnel) => funnel.id === funnelId)
                          ?.FunnelPages.length || 0

                      await upsertFunnelPage(
                        subaccountId,
                        {
                          ...defaultData,
                          id: v4(),
                          order: lastFunnelPage,
                          visits: 0,
                          name: `${defaultData.name} Copy`,
                          pathName: `${defaultData.pathName}copy`,
                          content: defaultData.content,
                        },
                        funnelId
                      )
                      toast({
                        title: 'Step duplicated',
                        description: 'Created a copy of this funnel step.',
                      })
                      router.refresh()
                    }}
                  >
                    <CopyPlus className="h-4 w-4" aria-hidden="true" />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Delete funnel step"
                    className="border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    disabled={form.formState.isSubmitting}
                    type="button"
                    onClick={async () => {
                      const response = await deleteFunnelePage(defaultData.id)
                      await seveActivityLogsNotification({
                        agencyId: undefined,
                        description: `Deleted a funnel page | ${response?.name}`,
                        subaccountId,
                      })
                      toast({
                        title: 'Step deleted',
                        description: 'Removed funnel step.',
                      })
                      setClose()
                      router.refresh()
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </>
=======
            <FormField
              disabled={form.formState.isSubmitting || order === 0}
              control={form.control}
              name="pathName"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormLabel>Path Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Path for the page"
                      {...field}
                      value={field.value?.toLowerCase()}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center gap-2">
              <Button
                className="w-22 self-end"
                disabled={form.formState.isSubmitting}
                type="submit"
              >
                {form.formState.isSubmitting ? <Loading /> : 'Save Page'}
              </Button>

              {defaultData?.id && (
                <Button
                  variant={'outline'}
                  className="w-22 self-end border-destructive text-destructive hover:bg-destructive"
                  disabled={form.formState.isSubmitting}
                  type="button"
                  onClick={async () => {
                    const response = await deleteFunnelePage(defaultData.id)
                    await seveActivityLogsNotification({
                      agencyId: undefined,
                      description: `Deleted a funnel page | ${response?.name}`,
                      subaccountId: subaccountId,
                    })
                    router.refresh()
                  }}
                >
                  {form.formState.isSubmitting ? <Loading /> : <Trash />}
                </Button>
              )}
              {defaultData?.id && (
                <Button
                  variant={'outline'}
                  size={'icon'}
                  disabled={form.formState.isSubmitting}
                  type="button"
                  onClick={async () => {
                    const response = await getFunnels(subaccountId)
                    const lastFunnelPage = response.find(
                      (funnel) => funnel.id === funnelId
                    )?.FunnelPages.length

                    await upsertFunnelPage(
                      subaccountId,
                      {
                        ...defaultData,
                        id: v4(),
                        order: lastFunnelPage ? lastFunnelPage : 0,
                        visits: 0,
                        name: `${defaultData.name} Copy`,
                        pathName: `${defaultData.pathName}copy`,
                        content: defaultData.content,
                      },
                      funnelId
                    )
                    toast({
                      title: 'Success',
                      description: 'Saves Funnel Page Details',
                    })
                    router.refresh()
                  }}
                >
                  {form.formState.isSubmitting ? <Loading /> : <CopyPlusIcon />}
                </Button>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default CreateFunnelPage
