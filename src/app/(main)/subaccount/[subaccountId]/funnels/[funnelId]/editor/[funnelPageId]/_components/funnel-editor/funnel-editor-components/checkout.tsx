'use client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EditorBtns } from '@/lib/constants'
import { getFunnel } from '@/lib/queries'
import { EditorElement, useEditor } from '@/providers/editor/editor-provider'
import clsx from 'clsx'
import { CreditCard, Trash } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

type Props = {
  element: EditorElement
}

type LiveProduct = {
  name?: string
  price?: number | string
  currency?: string
}

const Checkout = (props: Props) => {
  const { dispatch, state, funnelId, pageDetails } = useEditor()
  const router = useRouter()
  const [livePrices, setLivePrices] = useState<LiveProduct[]>([])
  const styles = props.element.styles

  useEffect(() => {
    if (!funnelId) return
    const fetchData = async () => {
      try {
        const funnelData = await getFunnel(funnelId)
        const parsed = JSON.parse(funnelData?.liveProducts || '[]')
        if (Array.isArray(parsed)) setLivePrices(parsed)
      } catch {
        setLivePrices([])
      }
    }
    fetchData()
  }, [funnelId])

  const handleDragStart = (e: React.DragEvent, type: EditorBtns) => {
    if (type === null) return
    e.dataTransfer.setData('componentType', type)
  }

  const handleOnClickBody = (e: React.MouseEvent) => {
    e.stopPropagation()
    dispatch({
      type: 'CHANGE_CLICKED_ELEMENT',
      payload: {
        elementDetails: props.element,
      },
    })
  }

  const goToNextPage = async () => {
    if (!state.editor.liveMode) return
    const funnelPages = await getFunnel(funnelId)
    if (!funnelPages || !pageDetails) return
    if (funnelPages.FunnelPages.length > pageDetails.order + 1) {
      const nextPage = funnelPages.FunnelPages.find(
        (page) => page.order === pageDetails.order + 1
      )
      if (!nextPage) return
      const scheme = (process.env.NEXT_PUBLIC_SCHEME || 'http://').trim()
      const domain = (process.env.NEXT_PUBLIC_DOMAIN || 'localhost:3000').trim()
      router.replace(`${scheme}${funnelPages.subDomainName}.${domain}/${nextPage.pathName}`)
    }
  }

  const handleDeleteElement = () => {
    dispatch({
      type: 'DELETE_ELEMENT',
      payload: { elementDetails: props.element },
    })
  }

  return (
    <div
      style={styles}
      draggable={!state.editor.liveMode}
      onDragStart={(e) => handleDragStart(e, 'paymentForm')}
      onClick={handleOnClickBody}
      className={clsx(
        'p-3 w-full m-[5px] relative text-[16px] transition-all flex items-center justify-center',
        {
          '!border-blue-500':
            state.editor.selectedElement.id === props.element.id,
          '!border-solid': state.editor.selectedElement.id === props.element.id,
          'border-dashed border-[1px] border-slate-300': !state.editor.liveMode,
        }
      )}
    >
      {state.editor.selectedElement.id === props.element.id &&
        !state.editor.liveMode && (
          <Badge className="absolute -top-[23px] -left-[1px] rounded-none rounded-t-lg">
            {state.editor.selectedElement.name}
          </Badge>
        )}

      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6 text-foreground shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="text-base font-semibold">Order checkout</h3>
            <p className="text-sm text-muted-foreground">
              {livePrices.length > 0
                ? `${livePrices.length} configured product item(s) linked to this funnel.`
                : 'Attach funnel products or complete step navigation when publishing.'}
            </p>
          </div>
        </div>
        {state.editor.liveMode && (
          <div className="mt-4">
            <Button type="button" onClick={goToNextPage} className="w-full">
              Continue to next step
            </Button>
          </div>
        )}
      </div>

      {state.editor.selectedElement.id === props.element.id &&
        !state.editor.liveMode && (
          <div className="absolute bg-primary px-2.5 py-1 text-xs font-bold -top-[25px] -right-[1px] rounded-none rounded-t-lg !text-white">
            <Trash
              className="cursor-pointer"
              size={16}
              onClick={handleDeleteElement}
            />
          </div>
        )}
    </div>
  )
}

export default Checkout
