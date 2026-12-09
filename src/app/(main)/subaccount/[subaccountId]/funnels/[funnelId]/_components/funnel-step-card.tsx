import { Card, CardContent } from '@/components/ui/card'
import { FunnelPage } from '@prisma/client'
import { ArrowDown, Mail } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { Draggable } from 'react-beautiful-dnd'
import { createPortal } from 'react-dom'

type Props = {
  funnelPage: FunnelPage
  index: number
  activePage: boolean
}

const FunnelStepCard = ({ activePage, funnelPage, index }: Props) => {
  const [portal, setPortal] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setPortal(document.getElementById('blur-page'))
  }, [])

  return (

    <Draggable
      draggableId={funnelPage.id.toString()}
      index={index}
    >
      {(provided, snapshot) => {
        if (snapshot.isDragging) {
          const offset = { x: 300 }
          const style = provided.draggableProps.style
          if (style && typeof style === 'object' && 'left' in style && typeof style.left === 'number') {
            provided.draggableProps.style = {
              ...style,
              left: style.left - offset.x,
            }
          }
        }

        const component = (
          <Card
<<<<<<< HEAD
            className={`relative my-2 cursor-grab p-0 transition-colors ${
              activePage ? 'border-primary bg-background' : 'border-border bg-background hover:border-primary/40'
            }`}
=======
            className="p-0 relative cursor-grab my-2"
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            ref={provided.innerRef}
          >
<<<<<<< HEAD
            <CardContent className="flex flex-row items-center gap-4 p-0">
              <div className="relative flex h-14 w-14 items-center justify-center border-r border-border bg-muted/40 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <ArrowDown
                  size={15}
                  className="absolute -bottom-2 text-primary"
                />
              </div>
              <span className="truncate pr-6 text-sm font-medium text-foreground">
                {funnelPage.name}
              </span>
            </CardContent>
            {activePage && (
              <div className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-primary" />
=======
            <CardContent className="p-0 flex items-center gap-4 flex-row">
              <div className="h-14 w-14 bg-muted flex items-center justify-center">
                <Mail />
                <ArrowDown
                  size={18}
                  className="absolute -bottom-2 text-primary"
                />
              </div>
              {funnelPage.name}
            </CardContent>
            {activePage && (
              <div className="w-2 top-2 right-2 h-2 absolute bg-emerald-500 rounded-full" />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
            )}
          </Card>
        )

        if (!portal) return component
        if (snapshot.isDragging) {
          return createPortal(component, portal)
        }
        return component
      }}
    </Draggable>
  )
}

export default FunnelStepCard
