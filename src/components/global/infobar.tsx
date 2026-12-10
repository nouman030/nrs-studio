'use client'

import { NotificationWithUser } from '@/lib/types'
import React, { useEffect, useState } from 'react'
import { twMerge } from 'tailwind-merge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../ui/sheet'
import { Bell } from 'lucide-react'
import { Role } from '@prisma/client'
import { Switch } from '../ui/switch'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { ModeToggle } from './mode-toggle'
import { UserButton } from '@clerk/nextjs'
import { Button } from '../ui/button'

type Props = {
  notifications: NotificationWithUser | []
  role?: Role
  className?: string
  subAccountId?: string
  workspaceLabel?: string
}

const InfoBar = ({
  notifications,
  subAccountId,
  className,
  role,
  workspaceLabel,
}: Props) => {
  const [allNotifications, setAllNotifications] = useState(notifications)
  const [showAll, setShowAll] = useState(true)

  useEffect(() => {
    setAllNotifications(notifications)
  }, [notifications])

  const handleFilterChange = (checked: boolean) => {
    setShowAll(!checked)
    if (!checked) {
      setAllNotifications(notifications)
    } else if (notifications?.length) {
      setAllNotifications(
        notifications.filter((item) => item.subAccountId === subAccountId)
      )
    }
  }

  return (
    <header
      className={twMerge(
        'fixed inset-x-0 top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 pl-16 backdrop-blur-md sm:px-6 md:left-[280px] md:pl-6',
        className
      )}
    >
      <div className="min-w-0">
        <p className="truncate font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {workspaceLabel || (subAccountId ? 'Client workspace' : 'Agency console')}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open activity notifications"
              className="relative h-10 w-10 bg-card"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {allNotifications && allNotifications.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brass px-1 font-mono text-[10px] font-semibold text-brass-foreground tabular-data"
                >
                  {allNotifications.length > 99 ? '99+' : allNotifications.length}
                </span>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent className="flex w-full flex-col overflow-y-auto border-l border-border bg-card p-6 sm:max-w-md">
            <SheetHeader className="border-b border-border pb-4 text-left">
              <SheetTitle>Activity notifications</SheetTitle>
              <SheetDescription>
                Recent workspace events, subaccount updates, and billing changes.
              </SheetDescription>
              {(role === 'AGENCY_ADMIN' || role === 'AGENCY_OWNER') && subAccountId && (
                <div className="mt-3 flex items-center justify-between rounded-md border border-border bg-secondary/50 px-3 py-2.5 text-sm text-foreground">
                  <label htmlFor="notif-subaccount-filter" className="cursor-pointer font-medium">
                    Current subaccount only
                  </label>
                  <Switch
                    id="notif-subaccount-filter"
                    checked={!showAll}
                    onCheckedChange={handleFilterChange}
                  />
                </div>
              )}
            </SheetHeader>

            <div className="mt-4 flex-1 space-y-3">
              {allNotifications?.map((notification) => {
                const parts = notification.notification.split('|')
                return (
                  <div
                    key={notification.id}
                    className="flex items-start gap-3 rounded-md border border-border bg-background/60 p-3"
                  >
                    <Avatar className="h-9 w-9 border border-border">
                      <AvatarImage
                        src={notification.User.avatarUrl}
                        alt={notification.User.name}
                      />
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {notification.User.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-snug">
                        <span className="font-semibold">{parts[0]}</span>
                        <span className="text-muted-foreground">{parts[1]}</span>
                        <span className="font-semibold">{parts[2]}</span>
                      </p>
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )
              })}

              {(!allNotifications || allNotifications.length === 0) && (
                <div className="rounded-md border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
                  No notifications recorded yet.
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        <ModeToggle />
        <div className="flex h-10 w-10 shrink-0 items-center justify-center">
          <UserButton
            appearance={{
              elements: {
                rootBox: 'flex items-center justify-center',
                avatarBox: 'h-9 w-9',
              },
            }}
          />
        </div>
      </div>
    </header>
  )
}

export default InfoBar
