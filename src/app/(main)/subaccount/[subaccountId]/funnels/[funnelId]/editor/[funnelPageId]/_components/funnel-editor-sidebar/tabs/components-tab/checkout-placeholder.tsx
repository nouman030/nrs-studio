import { EditorBtns } from '@/lib/constants'
<<<<<<< HEAD
import { CreditCard } from 'lucide-react'
=======
import { Youtube } from 'lucide-react'
import Image from 'next/image'
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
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
<<<<<<< HEAD
      className="flex h-14 w-14 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground"
    >
      <CreditCard size={24} />
=======
      className=" h-14 w-14 bg-muted rounded-lg flex items-center justify-center"
    >
      <Image
        src="/stripelogo.png"
        height={40}
        width={40}
        alt="stripe logo"
        className="object-cover"
      />
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
    </div>
  )
}

export default CheckoutPlaceholder
