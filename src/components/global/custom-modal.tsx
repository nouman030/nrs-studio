'use client'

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
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl bg-card p-6">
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
        <div className="max-h-[72vh] overflow-y-auto overscroll-contain pt-2 pr-1">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CustomModal
