'use client'
<<<<<<< HEAD

import { useModal } from '@/providers/modal-provider'
import React from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'

type Props = {
  title: string
  subheading: string
  children: React.ReactNode
  defaultOpen?: boolean
}

const CustomModal = ({ title, subheading, children, defaultOpen }: Props) => {
  const { isOpen, setClose } = useModal()

  return (
    <Dialog open={isOpen || defaultOpen} onOpenChange={setClose}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto bg-card p-6 overscroll-contain">
        <DialogHeader className="border-b border-border pb-4 text-left">
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {title}
          </DialogTitle>
          {subheading && (
            <DialogDescription className="text-sm text-muted-foreground">
              {subheading}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="pt-2">{children}</div>
      </DialogContent>
    </Dialog>
  )
}

export default CustomModal
=======
import { useModal } from '@/providers/modal-provider'
import React from 'react'
import { Dialog, DialogContent, DialogHeader } from '../ui/dialog'
import { DialogDescription, DialogTitle } from '@radix-ui/react-dialog'

type Props = {
    title : string
    subheading : string
    children: React.ReactNode
    defaultOpen?: boolean
}

const CustomModal = ({title , subheading ,children,defaultOpen}: Props) => {
  const {isOpen , setClose} = useModal() 
    return (
    <Dialog open={isOpen || defaultOpen}
    onOpenChange={setClose} >
        <DialogContent className='p-4 overflow-auto md:max-h-[90%] 
        md:h-fit max-h-[90%] h-fit w-full bg-card'> 
            <DialogHeader className='pt-8 text-left'>
                <DialogTitle className='text-2xl font-bold'>
                    {title}
                </DialogTitle>
                <DialogDescription>{subheading}</DialogDescription>
                {children}
            </DialogHeader>
        </DialogContent>
    </Dialog> 
  )
}

export default CustomModal
>>>>>>> 635948fda6091e0f792c777efe740a88801ec150
