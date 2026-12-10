'use client'

import {
  getSubAccountTeamMembers,
  seveActivityLogsNotification,
  searchContacts,
  upsertTicket,
} from '@/lib/queries'
import { TicketFormSchema, TicketWithTags } from '@/lib/types'
import { useModal } from '@/providers/modal-provider'
import { zodResolver } from '@hookform/resolvers/zod'
import { Contact, Tag, User } from '@prisma/client'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from '@/hooks/use-toast'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { CheckIcon, ChevronsUpDownIcon, User2 } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Button } from '../ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command'
import { cn } from '@/lib/utils'
import Loading from '../global/loading'
import TagCreator from '../global/tag-creator'

type Props = {
  laneId: string
  subaccountId?: string
  getNewTicket: (ticket: TicketWithTags[0]) => void
}

const TicketForm = ({ getNewTicket, laneId, subaccountId }: Props) => {
  const { data: defaultData, setClose } = useModal()
  const router = useRouter()
  const [tags, setTags] = useState<Tag[]>([])
  const [contact, setContact] = useState('')
  const [search, setSearch] = useState('')
  const [contactList, setContactList] = useState<Contact[]>([])
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [allTeamMembers, setAllTeamMembers] = useState<User[]>([])
  const [assignedTo, setAssignedTo] = useState(
    defaultData.ticket?.Assigned?.id || ''
  )

  const form = useForm<z.infer<typeof TicketFormSchema>>({
    mode: 'onBlur',
    resolver: zodResolver(TicketFormSchema),
    defaultValues: {
      name: defaultData.ticket?.name || '',
      description: defaultData.ticket?.description || '',
      value: String(defaultData.ticket?.value || 0),
    },
  })

  const isSubmitting = form.formState.isSubmitting

  useEffect(() => {
    if (subaccountId) {
      const fetchData = async () => {
        const response = await getSubAccountTeamMembers(subaccountId)
        if (response) setAllTeamMembers(response)
      }
      fetchData()
    }
  }, [subaccountId])

  useEffect(() => {
    if (defaultData.ticket) {
      form.reset({
        name: defaultData.ticket.name || '',
        description: defaultData.ticket.description || '',
        value: String(defaultData.ticket.value || 0),
      })
      if (defaultData.ticket.customerId) {
        setContact(defaultData.ticket.customerId)
      }

      const fetchData = async () => {
        const response = await searchContacts(
          defaultData.ticket?.Customer?.name || '',
          subaccountId
        )
        setContactList(response)
      }
      fetchData()
    }
  }, [defaultData, form])

  const onSubmit = async (values: z.infer<typeof TicketFormSchema>) => {
    if (!laneId) return
    try {
      const response = await upsertTicket(
        {
          ...values,
          laneId,
          id: defaultData.ticket?.id,
          assignedUserId: assignedTo || null,
          customerId: contact || null,
        },
        tags
      )

      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `Updated a ticket | ${response?.name}`,
        subaccountId,
      })

      toast({
        title: 'Ticket saved',
        description: `${response?.name || values.name} updated in pipeline.`,
      })
      if (response) getNewTicket(response)
      setClose()
      router.refresh()
    } catch {
      toast({
        variant: 'destructive',
        title: 'Save failed',
        description: 'Could not save ticket details.',
      })
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle>Ticket details</CardTitle>
        <CardDescription>
          Attach deal value in INR, tags, owner, and customer contact.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ticket name</FormLabel>
                  <FormControl>
                    <Input placeholder="Monthly retainer proposal" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Deal context and next steps" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              disabled={isSubmitting}
              control={form.control}
              name="value"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deal value (INR)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="45000"
                      inputMode="numeric"
                      className="tabular-data"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <p className="text-sm font-medium">Tags</p>
              <TagCreator
                subAccountId={subaccountId}
                getSelectedTags={setTags}
                defaultTags={defaultData.ticket?.Tags || []}
              />
            </div>

            <div className="space-y-2">
              <FormLabel>Assigned team member</FormLabel>
              <Select onValueChange={setAssignedTo} value={assignedTo}>
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage alt="" />
                          <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                            <User2 size={12} />
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-muted-foreground">
                          Unassigned
                        </span>
                      </div>
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {allTeamMembers.map((teamMember) => (
                    <SelectItem key={teamMember.id} value={teamMember.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage alt={teamMember.name} src={teamMember.avatarUrl} />
                          <AvatarFallback className="bg-primary text-xs text-primary-foreground">
                            <User2 size={12} />
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{teamMember.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <FormLabel>Customer contact</FormLabel>
              <Popover>
                <PopoverTrigger asChild className="w-full">
                  <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between"
                  >
                    {contact
                      ? contactList.find((c) => c.id === contact)?.name || 'Selected contact'
                      : 'Select customer...'}
                    <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-60" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] max-w-[400px] p-0">
                  <Command>
                    <CommandInput
                      placeholder="Search contacts..."
                      className="h-9"
                      value={search}
                      onValueChange={(val) => {
                        setSearch(val)
                        if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
                        saveTimerRef.current = setTimeout(async () => {
                          const response = await searchContacts(val, subaccountId)
                          setContactList(response)
                        }, 450)
                      }}
                    />
                    <CommandList>
                      <CommandEmpty>No customer found.</CommandEmpty>
                      <CommandGroup>
                        {contactList.map((c) => (
                          <CommandItem
                            key={c.id}
                            value={c.id}
                            onSelect={(currentValue) => {
                              setContact(currentValue === contact ? '' : currentValue)
                            }}
                          >
                            {c.name}
                            <CheckIcon
                              className={cn(
                                'ml-auto h-4 w-4',
                                contact === c.id ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <Button className="mt-2 w-fit" disabled={isSubmitting} type="submit">
              {isSubmitting ? (
                <>
                  <Loading />
                  Saving...
                </>
              ) : (
                'Save ticket'
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

export default TicketForm
