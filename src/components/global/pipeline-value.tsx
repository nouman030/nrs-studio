'use client'
<<<<<<< HEAD

import { getPipelines } from '@/lib/queries'
import { Prisma } from '@prisma/client'
import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
=======
import { getPipelines } from '@/lib/queries'
import { Prisma } from '@prisma/client'
import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader } from '../ui/card'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
import { Progress } from '../ui/progress'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '../ui/select'

type Props = {
  subaccountId: string
}

const PipelineValue = ({ subaccountId }: Props) => {
  const [pipelines, setPipelines] = useState<
    Prisma.PromiseReturnType<typeof getPipelines>
  >([])
<<<<<<< HEAD
  const [selectedPipelineId, setSelectedPipelineId] = useState('')
=======

  const [selectedPipelineId, setselectedPipelineId] = useState('')
  const [pipelineClosedValue, setPipelineClosedValue] = useState(0)
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150

  useEffect(() => {
    const fetchData = async () => {
      const res = await getPipelines(subaccountId)
      setPipelines(res)
<<<<<<< HEAD
      if (res[0]?.id) setSelectedPipelineId(res[0].id)
=======
      setselectedPipelineId(res[0]?.id)
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    }
    fetchData()
  }, [subaccountId])

<<<<<<< HEAD
  const { openValue, closedValue } = useMemo(() => {
    const active = pipelines.find((pipeline) => pipeline.id === selectedPipelineId)
    if (!active?.Lane?.length) return { openValue: 0, closedValue: 0 }

    let open = 0
    let closed = 0
    active.Lane.forEach((lane, idx, arr) => {
      const sum = lane.Tickets.reduce(
        (acc, ticket) => acc + (Number(ticket?.value) || 0),
        0
      )
      if (idx === arr.length - 1) closed += sum
      else open += sum
    })
    return { openValue: open, closedValue: closed }
  }, [selectedPipelineId, pipelines])

  const totalValue = openValue + closedValue
  const pipelineRate = totalValue > 0 ? (closedValue / totalValue) * 100 : 0

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Pipeline conversion</CardTitle>
        <CardDescription>
          Value in final closing lane vs. open pipeline stages.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground tabular-data">
          <span>Closed ₹{closedValue.toLocaleString('en-IN')}</span>
          <span>Total ₹{totalValue.toLocaleString('en-IN')}</span>
        </div>

        <Progress value={pipelineRate} className="h-2" />

        <Select value={selectedPipelineId} onValueChange={setSelectedPipelineId}>
          <SelectTrigger className="w-full">
=======
  const totalPipelineValue = useMemo(() => {
    if (pipelines.length) {
      return (
        pipelines
          .find((pipeline) => pipeline.id === selectedPipelineId)
          ?.Lane?.reduce((totalLanes, lane, currentLaneIndex, array) => {
            const laneTicketsTotal = lane.Tickets.reduce(
              (totalTickets, ticket) => totalTickets + Number(ticket?.value),
              0
            )
            if (currentLaneIndex === array.length - 1) {
              setPipelineClosedValue(laneTicketsTotal || 0)
              return totalLanes
            }
            return totalLanes + laneTicketsTotal
          }, 0) || 0
      )
    }
    return 0
  }, [selectedPipelineId, pipelines])

  const pipelineRate = useMemo(
    () =>
      (pipelineClosedValue / (totalPipelineValue + pipelineClosedValue)) * 100,
    [pipelineClosedValue, totalPipelineValue]
  )

  return (
    <Card className="relative w-full xl:w-[350px]">
      <CardHeader>
        <CardDescription>Pipeline Value</CardDescription>
        <small className="text-xs text-muted-foreground">
          Pipeline Progress
        </small>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">
              Closed ₹{pipelineClosedValue}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">
              Total ₹{totalPipelineValue + pipelineClosedValue}
            </p>
          </div>
        </div>
        <Progress
          color="green"
          value={pipelineRate}
          className="h-2"
        />
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        <p className="mb-2">
          Total value of all tickets in the given pipeline except the last lane.
          Your last lane is considered your closing lane in every pipeline.
        </p>
        <Select
          value={selectedPipelineId}
          onValueChange={setselectedPipelineId}
        >
          <SelectTrigger className="w-[180px]">
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            <SelectValue placeholder="Select a pipeline" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Pipelines</SelectLabel>
              {pipelines.map((pipeline) => (
<<<<<<< HEAD
                <SelectItem value={pipeline.id} key={pipeline.id}>
=======
                <SelectItem
                  value={pipeline.id}
                  key={pipeline.id}
                >
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
                  {pipeline.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  )
}

export default PipelineValue
