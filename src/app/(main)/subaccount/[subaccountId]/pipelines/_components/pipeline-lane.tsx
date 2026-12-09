'use client'
import CreateLaneForm from '@/components/forms/lane-form'
import CustomModal from '@/components/global/custom-modal'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { deleteLane, seveActivityLogsNotification } from '@/lib/queries'
import { LaneDetail, TicketWithTags } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useModal } from '@/providers/modal-provider'
import { Draggable, Droppable } from 'react-beautiful-dnd'
import { Edit, MoreVertical, PlusCircleIcon, Trash } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { Dispatch, SetStateAction, useMemo } from 'react'
import TicketForm from '@/components/forms/ticket-form'
import PipelineTicket from './pipeline-ticket'

interface PipelaneLaneProps {
  setAllTickets: Dispatch<SetStateAction<TicketWithTags>>
  allTickets: TicketWithTags
  tickets: TicketWithTags
  pipelineId: string
  laneDetails: LaneDetail
  subaccountId: string
  index: number
}

const PipelineLane: React.FC<PipelaneLaneProps> = ({
  setAllTickets,
  tickets,
  pipelineId,
  laneDetails,
  subaccountId,
  allTickets,
  index,
}) => {
  const { setOpen } = useModal()
  const router = useRouter()

<<<<<<< HEAD
  const amt = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
=======
  const amt = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
  })

  const laneAmt = useMemo(() => {
    return tickets.reduce(
      (sum, ticket) => sum + (Number(ticket?.value) || 0),
      0
    )
  }, [tickets])

<<<<<<< HEAD
  const dotColors = ['bg-primary', 'bg-accent', 'bg-emerald-600', 'bg-muted-foreground']
  const dotColorClass = dotColors[index % dotColors.length]
=======
  const randomColor = `#${Math.random().toString(16).slice(2, 8)}`
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  const addNewTicket = (ticket: TicketWithTags[0]) => {
    setAllTickets([...allTickets, ticket])
  }

  const handleCreateTicket = () => {
    setOpen(
      <CustomModal
        title="Create A Ticket"
        subheading="Tickets are a great way to keep track of tasks"
      >
        <TicketForm
          getNewTicket={addNewTicket}
          laneId={laneDetails.id}
          subaccountId={subaccountId}
        />
      </CustomModal>
    )
  }

  const handleEditLane = () => {
    setOpen(
      <CustomModal
        title="Edit Lane Details"
        subheading=""
      >
        <CreateLaneForm
          pipelineId={pipelineId}
          defaultData={laneDetails}
        />
      </CustomModal>
    )
  }

  const handleDeleteLane = async () => {
    try {
      const response = await deleteLane(laneDetails.id)
      await seveActivityLogsNotification({
        agencyId: undefined,
        description: `Deleted a lane | ${response?.name}`,
        subaccountId,
      })
      router.refresh()
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <Draggable draggableId={laneDetails.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          {...provided.draggableProps}
          ref={provided.innerRef}
          className="h-full"
        >
          <AlertDialog>
            <DropdownMenu>
<<<<<<< HEAD
              <div className="relative flex h-[620px] w-[310px] flex-shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card">
                <div
                  {...provided.dragHandleProps}
                  className="z-10 flex h-14 shrink-0 cursor-grab items-center justify-between border-b border-border bg-background px-4"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={cn('h-2.5 w-2.5 shrink-0 rounded-full', dotColorClass)}
                    />
                    <span className="truncate text-sm font-semibold text-foreground">
                      {laneDetails.name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="secondary" className="font-mono text-xs tabular-data">
                      {amt.format(laneAmt)}
                    </Badge>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Lane options for ${laneDetails.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </DropdownMenuTrigger>
=======
              <div className="bg-slate-200/30 dark:bg-background/20 h-[600px] w-[300px] px-4 relative rounded-lg overflow-visible flex-shrink-0">
                <div
                  {...provided.dragHandleProps}
                  className="h-14 backdrop-blur-lg dark:bg-background/40 bg-slate-200/60 absolute top-0 left-0 right-0 z-10"
                >
                  <div className="h-full flex items-center p-4 justify-between cursor-grab border-b-[1px]">
                    <div className="flex items-center w-full gap-2">
                      <div
                        className={cn('w-4 h-4 rounded-full')}
                        style={{ background: randomColor }}
                      />
                      <span className="font-bold text-sm">
                        {laneDetails.name}
                      </span>
                    </div>
                    <div className="flex items-center flex-row">
                      <Badge className="bg-white text-black">
                        {amt.format(laneAmt)}
                      </Badge>
                      <DropdownMenuTrigger>
                        <MoreVertical className="text-muted-foreground cursor-pointer" />
                      </DropdownMenuTrigger>
                    </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  </div>
                </div>

                <Droppable
                  droppableId={laneDetails.id.toString()}
                  key={laneDetails.id}
                  type="ticket"
                >
                  {(provided) => (
<<<<<<< HEAD
                    <div className="flex-1 overflow-y-auto px-3 py-3">
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="min-h-[120px] space-y-3"
=======
                    <div className="max-h-[700px]  pt-12">
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="mt-2"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      >
                        {tickets.map((ticket, index) => (
                          <PipelineTicket
                            allTickets={allTickets}
                            setAllTickets={setAllTickets}
                            subaccountId={subaccountId}
                            ticket={ticket}
                            key={ticket.id.toString()}
                            index={index}
                          />
                        ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>

<<<<<<< HEAD
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Lane Options</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem className="flex items-center gap-2 text-destructive focus:text-destructive">
=======
                <DropdownMenuContent>
                  <DropdownMenuLabel>Options</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <AlertDialogTrigger>
                    <DropdownMenuItem className="flex items-center gap-2">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                      <Trash size={15} />
                      Delete
                    </DropdownMenuItem>
                  </AlertDialogTrigger>

                  <DropdownMenuItem
                    className="flex items-center gap-2"
                    onClick={handleEditLane}
                  >
                    <Edit size={15} />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="flex items-center gap-2"
                    onClick={handleCreateTicket}
                  >
                    <PlusCircleIcon size={15} />
                    Create Ticket
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </div>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
<<<<<<< HEAD
                    Delete lane "{laneDetails.name}"?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the lane
                    and all tickets inside it.
=======
                    Are you absolutely sure?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    your account and remove your data from our servers.
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex items-center">
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive"
                    onClick={handleDeleteLane}
                  >
                    Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </DropdownMenu>
          </AlertDialog>
        </div>
      )}
    </Draggable>
  )
}

export default PipelineLane

