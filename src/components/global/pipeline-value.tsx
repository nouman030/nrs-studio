'use client'

import { getPipelines } from '@/lib/queries'
import { Prisma } from '@prisma/client'
import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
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
  const [selectedPipelineId, setSelectedPipelineId] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      const res = await getPipelines(subaccountId)
      setPipelines(res)
      if (res[0]?.id) setSelectedPipelineId(res[0].id)
    }
    fetchData()
  }, [subaccountId])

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
            <SelectValue placeholder="Select a pipeline" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Pipelines</SelectLabel>
              {pipelines.map((pipeline) => (
                <SelectItem value={pipeline.id} key={pipeline.id}>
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
