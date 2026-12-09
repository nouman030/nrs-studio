'use client'
import LaneForm from '@/components/forms/lane-form'
import CustomModal from '@/components/global/custom-modal'
import { Button } from '@/components/ui/button'
import {
  LaneDetail,
  PipelineDetailsWithLanesCardsTagsTickets,
  TicketandTags,
} from '@/lib/types'
import { useModal } from '@/providers/modal-provider'
import { Lane, Ticket } from '@prisma/client'
import { Flag, Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { DragDropContext, Droppable, DropResult } from 'react-beautiful-dnd'
import PipelineLane from './pipeline-lane'

type Props = {
  lanes: LaneDetail[]
  pipelineId: string
  subaccountId: string
  pipelineDetails: PipelineDetailsWithLanesCardsTagsTickets
  updateLanesOrder: (lanes: Lane[]) => Promise<void>
  updateTicketsOrder: (tickets: Ticket[]) => Promise<void>
}

const PipelineView = ({
  lanes,
  pipelineDetails,
  pipelineId,
  subaccountId,
  updateLanesOrder,
  updateTicketsOrder,
}: Props) => {
  const { setOpen } = useModal()
  const router = useRouter()
  const [allLanes, setAllLanes] = useState<LaneDetail[]>([])

  useEffect(() => {
    setAllLanes(lanes)
  }, [lanes])

  const ticketsFromAllLanes: TicketandTags[] = []
  lanes.forEach((item) => {
    item.Tickets.forEach((i) => {
      ticketsFromAllLanes.push(i)
    })
  })
  const [allTickets, setAllTickets] = useState(ticketsFromAllLanes)

  const handleAddLane = () => {
    setOpen(
      <CustomModal
        title="Create A Lane"
        subheading="Lanes allow you to group tickets"
      >
        <LaneForm pipelineId={pipelineId} />
      </CustomModal>
    )
  }

  const onDragEnd = async (dropResult: DropResult) => {
    const { destination, source, type, draggableId } = dropResult

    // Return if dropped outside valid droppable
    if (!destination) return

    // Return if dropped in same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    // Handle lane reordering
    if (type === 'lane') {
      const newLanes = Array.from(allLanes)
      const [movedLane] = newLanes.splice(source.index, 1)
      newLanes.splice(destination.index, 0, movedLane)

      const updatedLanes = newLanes.map((lane, idx) => ({
        ...lane,
        order: idx,
      }))

      setAllLanes(updatedLanes)
      await updateLanesOrder(updatedLanes)
      return
    }

    // Handle ticket movement
    if (type === 'ticket') {
      const sourceLane = allLanes.find(lane => lane.id === source.droppableId)
      const destLane = allLanes.find(lane => lane.id === destination.droppableId)

      if (!sourceLane || !destLane) return

      const newSourceTickets = Array.from(sourceLane.Tickets)
      const [movedTicket] = newSourceTickets.splice(source.index, 1)

      // Update ticket's laneId
      const updatedTicket = {
        ...movedTicket,
        laneId: destination.droppableId,
        order: destination.index,
      }

      // Handle moving within same lane
      if (source.droppableId === destination.droppableId) {
        newSourceTickets.splice(destination.index, 0, updatedTicket)
        const updatedLanes = allLanes.map(lane => {
          if (lane.id === sourceLane.id) {
            return {
              ...lane,
              Tickets: newSourceTickets.map((ticket, idx) => ({
                ...ticket,
                order: idx,
              })),
            }
          }
          return lane
        })
        setAllLanes(updatedLanes)
        await updateTicketsOrder(newSourceTickets)
      }
      // Handle moving between different lanes
      else {
        const newDestTickets = Array.from(destLane.Tickets)
        newDestTickets.splice(destination.index, 0, updatedTicket)

        const updatedLanes = allLanes.map(lane => {
          if (lane.id === sourceLane.id) {
            return {
              ...lane,
              Tickets: newSourceTickets.map((ticket, idx) => ({
                ...ticket,
                order: idx,
              })),
            }
          }
          if (lane.id === destLane.id) {
            return {
              ...lane,
              Tickets: newDestTickets.map((ticket, idx) => ({
                ...ticket,
                order: idx,
              })),
            }
          }
          return lane
        })

        setAllLanes(updatedLanes)
        await updateTicketsOrder([...newSourceTickets, ...newDestTickets])
      }

      router.refresh()
    }
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
<<<<<<< HEAD
      <div className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8 use-automation-zoom-in">
        <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="heading-2 text-foreground">{pipelineDetails?.name}</h1>
          </div>
          <Button className="gap-2 self-start sm:self-auto" onClick={handleAddLane}>
            <Plus className="h-4 w-4" />
            Create Lane
          </Button>
        </div>

=======
      <div className="bg-white/60 dark:bg-background/60 rounded-xl p-4 use-automation-zoom-in">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl">{pipelineDetails?.name}</h1>
          <Button
            className="flex items-center gap-4"
            onClick={handleAddLane}
          >
            <Plus size={15} />
            Create Lane
          </Button>
        </div>
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
        <Droppable
          droppableId="lanes"
          type="lane"
          direction="horizontal"
        >
          {(provided) => (
            <div
<<<<<<< HEAD
              className="flex items-start gap-4 overflow-x-auto pb-4"
=======
              className="flex items-center  overflow-auto mt-4"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
              {...provided.droppableProps}
              ref={provided.innerRef}
            >
              {allLanes.map((lane, index) => (
                <PipelineLane
                  key={lane.id}
                  allTickets={allTickets}
                  setAllTickets={setAllTickets}
                  subaccountId={subaccountId}
                  pipelineId={pipelineId}
                  tickets={lane.Tickets}
                  laneDetails={lane}
                  index={index}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
<<<<<<< HEAD

        {allLanes.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
              <Flag className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">No pipeline lanes yet</p>
              <p className="text-xs text-muted-foreground">
                Create stages like New Lead, Discovery, and Closed to track active client deals.
              </p>
=======
        {allLanes.length == 0 && (
          <div className="flex items-center justify-center w-full flex-col">
            <div className="opacity-100">
              <Flag
                width="100%"
                height="100%"
                className="text-muted-foreground"
              />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            </div>
          </div>
        )}
      </div>
    </DragDropContext>
  )
}

export default PipelineView

