'use client'
<<<<<<< HEAD

=======
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import React, { useEffect } from 'react'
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
import { useForm } from 'react-hook-form'
<<<<<<< HEAD
import { Lane } from '@prisma/client'
import { Input } from '../ui/input'
=======
import { Funnel, Lane, Pipeline } from '@prisma/client'
import { Input } from '../ui/input'

>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { LaneFormSchema } from '@/lib/types'
import {
  getPipelineDetails,
  seveActivityLogsNotification,
<<<<<<< HEAD
  upsertLane,
} from '@/lib/queries'
=======
  upsertFunnel,
  upsertLane,
  upsertPipeline,
} from '@/lib/queries'
import { v4 } from 'uuid'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { toast } from '@/hooks/use-toast'
import { useModal } from '@/providers/modal-provider'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'

interface CreateLaneFormProps {
  defaultData?: Lane
  pipelineId: string
}

const LaneForm: React.FC<CreateLaneFormProps> = ({
  defaultData,
  pipelineId,
}) => {
  const { setClose } = useModal()
  const router = useRouter()
<<<<<<< HEAD

  const form = useForm<z.infer<typeof LaneFormSchema>>({
    mode: 'onBlur',
=======
  const form = useForm<z.infer<typeof LaneFormSchema>>({
    mode: 'onChange',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    resolver: zodResolver(LaneFormSchema),
    defaultValues: {
      name: defaultData?.name || '',
    },
  })

  useEffect(() => {
    if (defaultData) {
      form.reset({
        name: defaultData.name || '',
      })
    }
<<<<<<< HEAD
  }, [defaultData, form])

  const isSubmitting = form.formState.isSubmitting
=======
  }, [defaultData])

  const isLoading = form.formState.isLoading
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const onSubmit = async (values: z.infer<typeof LaneFormSchema>) => {
    if (!pipelineId) return
    try {
      const response = await upsertLane({
        ...values,
        id: defaultData?.id,
<<<<<<< HEAD
        pipelineId,
=======
        pipelineId: pipelineId,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        order: defaultData?.order,
      })

      const d = await getPipelineDetails(pipelineId)
      if (!d) return

      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a lane | ${response?.name}`,
        subaccountId: d.subAccountId,
      })

      toast({
<<<<<<< HEAD
        title: 'Lane saved',
        description: `${response?.name || values.name} lane updated.`,
      })

      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: 'Could not save lane details.',
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Lane details</CardTitle>
        <CardDescription>
          Define a pipeline stage name to group incoming deal tickets.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              disabled={isSubmitting}
=======
        title: 'Success',
        description: 'Saved pipeline details',
      })

      router.refresh()
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Oppse!',
        description: 'Could not save pipeline details',
      })
    }
    setClose()
  }
  return (
    <Card className="w-full ">
      <CardHeader>
        <CardTitle>Lane Details</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <FormField
              disabled={isLoading}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
<<<<<<< HEAD
                  <FormLabel>Lane name</FormLabel>
                  <FormControl>
                    <Input placeholder="Proposal Sent" {...field} />
=======
                  <FormLabel>Lane Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Lane Name"
                      {...field}
                    />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
                'Save lane'
              )}
=======
            <Button
              className="w-20 mt-4"
              disabled={isLoading}
              type="submit"
            >
              {form.formState.isSubmitting ? <Loading /> : 'Save'}
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default LaneForm
