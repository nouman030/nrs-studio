import { EditorBtns } from '@/lib/constants'
import { CreditCard } from 'lucide-react'
import React from 'react'

type Props = {}

const CheckoutPlaceholder = (props: Props) => {
  const handleDragStart = (e: React.DragEvent, type: EditorBtns) => {
    if (type === null) return
    e.dataTransfer.setData('componentType', type)
  }
  return (
    <div
      draggable
      onDragStart={(e) => handleDragStart(e, 'paymentForm')}
      className="flex h-14 w-14 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground"
    >
      <CreditCard size={24} />
    </div>
  )
}

export default CheckoutPlaceholder
