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
import { Pipeline } from '@prisma/client'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import Loading from '../global/loading'
import { CreatePipelineFormSchema } from '@/lib/types'
import { seveActivityLogsNotification, upsertPipeline } from '@/lib/queries'
=======
import { Funnel, Pipeline } from '@prisma/client'
import { Input } from '../ui/input'

import { Button } from '../ui/button'
import Loading from '../global/loading'
import { CreatePipelineFormSchema } from '@/lib/types'
import {
  seveActivityLogsNotification,
  upsertFunnel,
  upsertPipeline,
} from '@/lib/queries'
import { v4 } from 'uuid'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { toast } from '@/hooks/use-toast'
import { useModal } from '@/providers/modal-provider'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'

interface CreatePipelineFormProps {
  defaultData?: Pipeline
  subAccountId?: string
}

const CreatePipelineForm: React.FC<CreatePipelineFormProps> = ({
  defaultData,
  subAccountId,
}) => {
<<<<<<< HEAD
  const { setClose } = useModal()
  const router = useRouter()

  const form = useForm<z.infer<typeof CreatePipelineFormSchema>>({
    mode: 'onBlur',
=======
  const { data, isOpen, setOpen, setClose } = useModal()
  const router = useRouter()
  const form = useForm<z.infer<typeof CreatePipelineFormSchema>>({
    mode: 'onChange',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    resolver: zodResolver(CreatePipelineFormSchema),
    defaultValues: {
      name: defaultData?.name || '',
    },
  })

  useEffect(() => {
    if (defaultData) {
<<<<<<< HEAD
      form.reset({ name: defaultData.name || '' })
    }
  }, [defaultData, form])

  const isSubmitting = form.formState.isSubmitting
=======
      form.reset({
        name: defaultData.name || '',
      })
    }
  }, [defaultData])

  const isLoading = form.formState.isLoading
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const onSubmit = async (values: z.infer<typeof CreatePipelineFormSchema>) => {
    if (!subAccountId) return
    try {
      const response = await upsertPipeline({
        ...values,
        id: defaultData?.id,
<<<<<<< HEAD
        subAccountId,
=======
        subAccountId: subAccountId,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
      })

      await seveActivityLogsNotification({
        agencyId: undefined,
<<<<<<< HEAD
        description: `Updated pipeline | ${response?.name}`,
=======
        description: `Updates a pipeline | ${response?.name}`,
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        subaccountId: subAccountId,
      })

      toast({
<<<<<<< HEAD
        title: 'Pipeline saved',
        description: `${response?.name || values.name} is ready.`,
      })
      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: 'Could not save pipeline details.',
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Pipeline details</CardTitle>
        <CardDescription>
          Name your sales pipeline to organize deal lanes and tickets.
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
        <CardTitle>Pipeline Details</CardTitle>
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
                  <FormLabel>Pipeline name</FormLabel>
                  <FormControl>
                    <Input placeholder="Retainer deals" {...field} />
=======
                  <FormLabel>Pipeline Name</FormLabel>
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

<<<<<<< HEAD
            <Button className="mt-2 w-fit" disabled={isSubmitting} type="submit">
              {isSubmitting ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : (
                'Save pipeline'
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

export default CreatePipelineForm
<<<<<<< HEAD
=======


>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
